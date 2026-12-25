
const express = require("express");
const crypto = require("crypto");
const teacherReply = require("./teacher");
const db = require("./db");

const app = express();
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});
const PORT = process.env.PORT || 3000;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN;

const WHATSAPP_VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN;
const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;

const META_APP_SECRET = process.env.META_APP_SECRET;

app.use(express.json({
  limit: "20kb",
  verify: (req, res, buffer) => {
    req.rawBody = Buffer.from(buffer);
  }
}));

const SYSTEM = {
  name: "Mod(IA)",
  teacher: "Teacher",
  version: "2.3.0",
  freeMessages: 10,
  accessDays: 30,
  toleranceDays: 7,
  historyLimit: 12
};

const VALID_LEVELS = [
  "beginner",
  "intermediate",
  "advanced"
];

function safeCompare(a, b) {
  if (!a || !b) return false;

  const first = Buffer.from(String(a));
  const second = Buffer.from(String(b));

  return (
    first.length === second.length &&
    crypto.timingSafeEqual(first, second)
  );
}

function requireAdmin(req, res, next) {
  const token = req.headers["x-admin-token"];

  if (!safeCompare(token, ADMIN_TOKEN)) {
    return res.status(401).json({
      error: "Admin authentication required."
    });
  }

  next();
}

function verifyMetaSignature(req) {
  if (!META_APP_SECRET) return false;

  const signature = req.headers["x-hub-signature-256"];

  if (!signature || !req.rawBody) return false;

  const expected =
    "sha256=" +
    crypto
      .createHmac("sha256", META_APP_SECRET)
      .update(req.rawBody)
      .digest("hex");

  return safeCompare(signature, expected);
}

// Obter ou criar aluno no PostgreSQL
async function getStudent(studentId, level) {
  let id = studentId;

  if (
    typeof id !== "string" ||
    !/^[a-zA-Z0-9_-]{8,100}$/.test(id)
  ) {
    id = crypto.randomUUID();
  }

  const validLevel = VALID_LEVELS.includes(level);

  await db.query(
    `INSERT INTO students (id, level)
     VALUES ($1, $2)
     ON CONFLICT (id)
     DO UPDATE SET
       level = CASE
         WHEN $3 THEN EXCLUDED.level
         ELSE students.level
       END,
       updated_at = NOW()`,
    [
      id,
      validLevel ? level : "beginner",
      validLevel
    ]
  );

  const studentResult = await db.query(
    `SELECT id, level, created_at
     FROM students
     WHERE id = $1`,
    [id]
  );

  const historyResult = await db.query(
    `SELECT role, content
     FROM (
       SELECT id, role, content
       FROM student_history
       WHERE student_id = $1
       ORDER BY id DESC
       LIMIT $2
     ) recent
     ORDER BY id ASC`,
    [id, SYSTEM.historyLimit]
  );

  return {
    id,
    student: {
      level: studentResult.rows[0].level,
      history: historyResult.rows
    }
  };
}

// Preparar contexto para o Teacher
function buildTeacherContext(student, message) {
  const levels = {
    beginner: "Beginner (A1-A2)",
    intermediate: "Intermediate (B1-B2)",
    advanced: "Advanced (C1-C2)"
  };

  const history = student.history
    .map(item => {
      const role = item.role === "assistant"
        ? "Teacher"
        : "Student";

      return `${role}: ${item.content}`;
    })
    .join("\n");

  return `
[STUDENT PROFILE]
English level: ${levels[student.level]}

[TEACHING INSTRUCTIONS]
Continue the existing conversation naturally.
Adapt vocabulary, grammar and explanations to the student's level.
Remember the previous conversation.
Do not ask the student to choose their level again.
Keep responses short, clear and easy to understand.
Correct important English mistakes constructively.

[PREVIOUS CONVERSATION]
${history || "This is the beginning of the conversation."}

[CURRENT STUDENT MESSAGE]
${message}

Respond directly to the current student message.
`.trim();
}

// Processar conversa e guardar permanentemente
async function handleStudentMessage(studentId, level, message) {
  const { id, student } = await getStudent(studentId, level);

  const context = buildTeacherContext(student, message);

  const reply = await teacherReply(context);

  const client = await db.pool.connect();

  try {
    await client.query("BEGIN");

    await client.query(
      `INSERT INTO student_history
       (student_id, role, content)
       VALUES
       ($1, 'user', $2),
       ($1, 'assistant', $3)`,
      [id, message, String(reply)]
    );

    await client.query(
      `DELETE FROM student_history
       WHERE student_id = $1
       AND id NOT IN (
         SELECT id
         FROM student_history
         WHERE student_id = $1
         ORDER BY id DESC
         LIMIT $2
       )`,
      [id, SYSTEM.historyLimit]
    );

    await client.query(
      `UPDATE students
       SET updated_at = NOW()
       WHERE id = $1`,
      [id]
    );

    await client.query("COMMIT");

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }

  return {
    id,
    level: student.level,
    reply
  };
}

// Página inicial
app.use(express.static("public"));

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/public/index.html");
});

// Estado do servidor
app.get("/health", (req, res) => {
  res.json({
    status: "online",
    project: SYSTEM.name,
    version: SYSTEM.version
  });
});

// Informações públicas
app.get("/system", (req, res) => {
  res.json({
    project: SYSTEM.name,
    teacher: SYSTEM.teacher,
    freeMessages: SYSTEM.freeMessages,
    accessDays: SYSTEM.accessDays,
    toleranceDays: SYSTEM.toleranceDays
  });
});

// Conversa com o Teacher
app.post("/chat", async (req, res) => {
  try {
    const { message, studentId, level } = req.body;

    if (
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        error: "Please send a valid message."
      });
    }

    if (message.length > 5000) {
      return res.status(413).json({
        error: "Message is too long."
      });
    }

    const result = await handleStudentMessage(
      studentId,
      level,
      message.trim()
    );

    res.json({
      project: SYSTEM.name,
      teacher: SYSTEM.teacher,
      studentId: result.id,
      level: result.level,
      reply: result.reply
    });

  } catch (error) {
    console.error("Teacher error:", error);

    res.status(500).json({
      error: "The Teacher could not process your message."
    });
  }
});

// WhatsApp: verificação da Meta
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (
    mode === "subscribe" &&
    WHATSAPP_VERIFY_TOKEN &&
    safeCompare(token, WHATSAPP_VERIFY_TOKEN)
  ) {
    console.log("WhatsApp webhook verified.");
    return res.status(200).send(challenge);
  }

  return res.sendStatus(403);
});

// Enviar resposta pelo WhatsApp
async function sendWhatsAppMessage(to, message) {
  if (
    !WHATSAPP_ACCESS_TOKEN ||
    !WHATSAPP_PHONE_NUMBER_ID
  ) {
    throw new Error("WhatsApp credentials are missing.");
  }

  const response = await fetch(
    `https://graph.facebook.com/v25.0/${WHATSAPP_PHONE_NUMBER_ID}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to,
        type: "text",
        text: {
          preview_url: false,
          body: String(message).slice(0, 4096)
        }
      })
    }
  );

  const result = await response.json();

  if (!response.ok) {
    console.error("WhatsApp API error:", result);
    throw new Error("Could not send WhatsApp message.");
  }

  return result;
}

// Processar mensagens recebidas do WhatsApp
async function processWhatsAppWebhook(body) {
  for (const entry of body.entry || []) {
    for (const change of entry.changes || []) {
      const value = change.value || {};

      for (const message of value.messages || []) {
        if (
          message.type !== "text" ||
          !message.from ||
          !message.text?.body ||
          !message.id
        ) {
          continue;
        }

        try {
          // Registo permanente para evitar duplicações
          const saved = await db.query(
            `INSERT INTO processed_whatsapp_messages
             (message_id)
             VALUES ($1)
             ON CONFLICT (message_id) DO NOTHING
             RETURNING message_id`,
            [message.id]
          );

          if (saved.rowCount === 0) {
            continue;
          }

          const studentId = "wa_" + message.from;

          const result = await handleStudentMessage(
            studentId,
            null,
            message.text.body.trim()
          );

          await sendWhatsAppMessage(
            message.from,
            result.reply
          );

          console.log("WhatsApp reply sent.");

        } catch (error) {
          console.error("WhatsApp processing error:", error);
        }
      }
    }
  }
}

// Receber mensagens do WhatsApp
app.post("/webhook", (req, res) => {
  if (!verifyMetaSignature(req)) {
    return res.sendStatus(401);
  }

  if (req.body.object !== "whatsapp_business_account") {
    return res.sendStatus(404);
  }

  res.sendStatus(200);

  setImmediate(() => {
    processWhatsAppWebhook(req.body).catch(error => {
      console.error("Webhook processing error:", error);
    });
  });
});

// Administração
app.get("/admin/status", requireAdmin, (req, res) => {
  res.json({
    project: SYSTEM.name,
    version: SYSTEM.version,
    status: "online",
    administration: "authorized",
    modules: [
      "Students",
      "Payments",
      "Teacher Evaluation",
      "System Updates",
      "AI Models",
      "Reports",
      "WhatsApp Integration",
      "Student History",
      "English Levels"
    ]
  });
});

app.get("/admin/config", requireAdmin, (req, res) => {
  res.json(SYSTEM);
});

// Rota inexistente
app.use((req, res) => {
  res.status(404).json({
    error: "Route not found."
  });
});

// Erros gerais
app.use((error, req, res, next) => {
  console.error(error);

  res.status(500).json({
    error: "Internal server error."
  });
});

// Iniciar servidor depois de preparar a base de dados
async function startServer() {
  try {
    await db.testConnection();
    await db.initializeDatabase();

    app.listen(PORT, () => {
      console.log(
        `Mod(IA) version ${SYSTEM.version} running on port ${PORT}`
      );
    });

  } catch (error) {
    console.error(
      "Could not initialize Mod(IA) database:",
      error.message
    );

    process.exit(1);
  }
}

startServer();
