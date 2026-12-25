
const API_URL = "https://mod-ia.onrender.com";

export async function checkServer() {
  const response = await fetch(`${API_URL}/health`);

  if (!response.ok) {
    throw new Error("Servidor indisponível.");
  }

  return response.json();
}

export async function sendMessage(message, studentId, level) {
  if (!studentId) {
    throw new Error("Identificação do estudante em falta.");
  }

  const response = await fetch(`${API_URL}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      message,
      studentId,
      level
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Erro ao contactar Teacher.");
  }

  return data;
}
