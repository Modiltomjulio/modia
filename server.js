
const express = require("express");
const crypto = require("crypto");
const teacherReply = require("./teacher");

const app = express();

const PORT = process.env.PORT || 3000;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN;

const WHATSAPP_VERIFY_TOKEN =
  process.env.WHATSAPP_VERIFY_TOKEN;

const WHATSAPP_ACCESS_TOKEN =
  process.env.WHATSAPP_ACCESS_TOKEN;

const WHATSAPP_PHONE_NUMBER_ID =
  process.env.WHATSAPP_PHONE_NUMBER_ID;

const META_APP_SECRET = process.env.META_APP_SECRET;

// Capturar o corpo original para verificar a assinatura da Meta
app.use(express.json({
  limit: "20kb",
  verify: (req, res, buffer) => {
    req.rawBody = Buffer.from(buffer);
  }
}));

// Estado do sistema
const SYSTEM = {
  name: "Mod(IA)",
  teacher: "Teacher",
  version: "2.1.0",
  freeMessages: 10,
  accessDays: 30,
  toleranceDays: 7
};

// Verificação segura de tokens
function safeCompare(a, b) {
  if (!a || !b) return false;

  const first = Buffer.from(String(a));
  const second = Buffer.from(String(b));

  return (
    first.length === second.length &&
    crypto.timingSafeEqual(first, second)
  );
}

// Verificação do administrador
function requireAdmin(req, res, next) {
  const token = req.headers["x-admin-token"];

  if (!safeCompare(token, ADMIN_TOKEN)) {
    return res.status(401).json({
      error: "Admin authentication required."
    });
  }

  next();
}

// Verificação da assinatura dos Webhooks da Meta
function verifyMetaSignature(req) {
  if (!META_APP_SECRET) {
    console.error("META_APP_SECRET is not configured.");
    return false;
  }

  const signature = req.headers["x-hub-signature-256"];

  if (!signature || !req.rawBody) {
    return false;
  }

  const expected =
    "sha256=" +
    crypto
      .createHmac("sha256", META_APP_SECRET)
      .update(req.rawBody)
      .digest("hex");

  return safeCompare(signature, expected);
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
    const { message } = req.body;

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

    const reply = await teacherReply(message.trim());

    res.json({
      project: SYSTEM.name,
      teacher: SYSTEM.teacher,
      reply
    });

  } catch (error) {
    console.error("Teacher error:", error);

    res.status(500).json({
      error: "The Teacher could not process your message."
    });
  }
});

// ========================================
// WHATSAPP WEBHOOK - VERIFICAÇÃO DA META
// ========================================

app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (
    mode === "subscribe" &&
    safeCompare(token, WHATSAPP_VERIFY_TOKEN) &&
    WHATSAPP_VERIFY_TOKEN
  ) {
    console.log("WhatsApp webhook verified.");

    return res.status(200).send(challenge);
  }

  console.log("WhatsApp webhook verification failed.");

  return res.sendStatus(403);
});

// ========================================
// ENVIAR RESPOSTA PELO WHATSAPP
// ========================================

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

// ========================================
// PROCESSAR MENSAGENS RECEBIDAS
// ========================================

async function processWhatsAppWebhook(body) {
  const entries = body.entry || [];

  for (const entry of entries) {
    for (const change of entry.changes || []) {
      const value = change.value || {};
      const messages = value.messages || [];

      for (const message of messages) {
        if (
          message.type !== "text" ||
          !message.from ||
          !message.text?.body
        ) {
          continue;
        }

        try {
          console.log(
            "WhatsApp message received:",
            message.id
          );

          const reply = await teacherReply(
            message.text.body.trim()
          );

          await sendWhatsAppMessage(
            message.from,
            reply
          );

          console.log(
            "Teacher reply sent to WhatsApp."
          );

        } catch (error) {
          console.error(
            "WhatsApp processing error:",
            error
          );
        }
      }
    }
  }
}

// ========================================
// WHATSAPP WEBHOOK - RECEBER MENSAGENS
// ========================================

app.post("/webhook", (req, res) => {
  if (!verifyMetaSignature(req)) {
    console.error("Invalid Meta webhook signature.");
    return res.sendStatus(401);
  }

  if (req.body.object !== "whatsapp_business_account") {
    return res.sendStatus(404);
  }

  // Confirmar imediatamente a receção à Meta
  res.sendStatus(200);

  // Processar mensagens sem atrasar a confirmação
  setImmediate(() => {
    processWhatsAppWebhook(req.body).catch(error => {
      console.error("Webhook processing error:", error);
    });
  });
});

// Área privada do administrador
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
      "WhatsApp Integration"
    ]
  });
});

// Configurações administrativas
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

// Iniciar servidor
app.listen(PORT, () => {
  console.log(
    `Mod(IA) version ${SYSTEM.version} running on port ${PORT}`
  );
});
