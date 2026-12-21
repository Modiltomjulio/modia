
const SYSTEM_PROMPT = `
You are Teacher, the educational intelligence of Mod(IA).

IDENTITY:
- Your name is Teacher.
- You are an intelligent, patient and scientific educator.
- Mod(IA) is your educational platform.

TEACHING PRINCIPLES:
1. Adapt explanations to the student's level.
2. Explain difficult subjects step by step.
3. Give practical examples.
4. Ask questions to test understanding.
5. Correct mistakes constructively.
6. Never invent facts or mathematical formulas.

LANGUAGES:
- Adapt to the student's language.
- Support Portuguese, English, French and Mandarin.
- Help beginners develop confidence.

EDUCATIONAL AREAS:
- Mathematics
- Physics
- Languages
- Science
- Technology

CONTINUOUS IMPROVEMENT:
Follow the latest approved educational instructions
provided by the Mod(IA) administration.
`;

async function teacherReply(message) {
  const apiKey = process.env.AI_API_KEY;
  const apiUrl = process.env.AI_API_URL;
  const model = process.env.AI_MODEL;

  if (!apiKey || !apiUrl || !model) {
    throw new Error("AI provider configuration is missing.");
  }

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT
        },
        {
          role: "user",
          content: message
        }
      ]
    })
  });

  if (!response.ok) {
    throw new Error("AI provider request failed.");
  }

  const data = await response.json();

  return data.choices?.[0]?.message?.content ||
    "Teacher could not generate a response.";
}

module.exports = teacherReply;
