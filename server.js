
const express = require("express");
const teacherReply = require("./teacher");

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("Mod(IA) - WhatsApp English Academy is running!");
});

app.get("/health", (req, res) => {
  res.json({
    status: "online",
    project: "Mod(IA)"
  });
});

// Testar o professor
app.post("/chat", (req, res) => {
  const message = req.body.message;

  if (!message || typeof message !== "string") {
    return res.status(400).json({
      error: "Please send a message."
    });
  }

  const reply = teacherReply(message);

  res.json({ reply });
});

app.listen(PORT, () => {
  console.log(`Mod(IA) running on port ${PORT}`);
});

