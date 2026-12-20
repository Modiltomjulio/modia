
const express = require("express");

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 3000;

// Página de funcionamento
app.get("/", (req, res) => {
  res.send("Mod(IA) - WhatsApp English Academy is running!");
});

// Verificação do servidor
app.get("/health", (req, res) => {
  res.json({
    status: "online",
    project: "Mod(IA)"
  });
});

// Preparação para receber mensagens do WhatsApp
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (
    mode === "subscribe" &&
    token === process.env.WHATSAPP_VERIFY_TOKEN
  ) {
    return res.status(200).send(challenge);
  }

  res.sendStatus(403);
});

// Receber notificações do WhatsApp
app.post("/webhook", (req, res) => {
  res.sendStatus(200);
});

app.listen(PORT, () => {
  console.log(`Mod(IA) running on port ${PORT}`);
});
