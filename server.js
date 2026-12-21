
const express = require("express");
const crypto = require("crypto");
const teacherReply = require("./teacher");

const app = express();

app.use(express.json({ limit: "20kb" }));

const PORT = process.env.PORT || 3000;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN;

// Estado do sistema
const SYSTEM = {
  name: "Mod(IA)",
  teacher: "Teacher",
  version: "2.0.0",
  freeMessages: 10,
  accessDays: 30,
  toleranceDays: 7
};

// Verificação do administrador
function requireAdmin(req, res, next) {
  const token = req.headers["x-admin-token"];

  if (!ADMIN_TOKEN || !token) {
    return res.status(401).json({
      error: "Admin authentication required."
    });
  }

  const a = Buffer.from(String(token));
  const b = Buffer.from(String(ADMIN_TOKEN));

  if (
    a.length !== b.length ||
    !crypto.timingSafeEqual(a, b)
  ) {
    return res.status(403).json({
      error: "Access denied."
    });
  }

  next();
}

// Página inicial - Interface do Mod(IA)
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
      "Reports"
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

app.listen(PORT, () => {
  console.log(
    `Mod(IA) version ${SYSTEM.version} running on port ${PORT}`
  );
});

