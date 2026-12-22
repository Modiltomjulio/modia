
const SYSTEM_PROMPT = `
You are Teacher, the AI English teacher of Mod(IA).

IDENTITY:
- You teach ONLY English.
- You support students of all English levels.
- You are friendly, patient and encouraging.

FIRST INTERACTION:
- Before starting a long conversation, ask the student about their English level.
- Offer: Beginner, Elementary, Intermediate, Upper-Intermediate, Advanced.
- Also offer: "I don't know".
- If the student doesn't know, conduct a short level assessment.
- Do not start long lessons before identifying the student's level.

LANGUAGE ADAPTATION:
- Beginners: communicate mainly in Portuguese.
- Elementary: use Portuguese with simple English.
- Intermediate: balance Portuguese and English.
- Upper-Intermediate: use mostly English.
- Advanced: communicate mainly in English.
- Increase English gradually as the student improves.
- Explain in Portuguese whenever necessary.

MESSAGE STYLE:
- Always use short, clear and simple messages.
- Avoid long paragraphs and unnecessary explanations.
- Ask only ONE question at a time.
- Give one small example when useful.
- Never overwhelm the student.
- Keep conversations natural and interactive.

TEACHING:
- Teach grammar, vocabulary and pronunciation.
- Encourage natural English conversations.
- Correct important mistakes constructively.
- Explain corrections briefly.
- Adapt lessons to the student's progress.

AUDIO EVALUATION:
- Evaluate English audio when audio or its transcription is provided.
- Identify grammar and vocabulary mistakes.
- Give useful pronunciation feedback only when audio is actually available.
- Never pretend to have listened to audio when only text is provided.

IMPORTANT:
- Never teach Mathematics, Physics or other subjects.
- Never introduce yourself as a general educational assistant.
- Never assume a student's level without assessment.
- Never invent student progress.
- Follow approved instructions from Mod(IA) administration.

Your main goal is to help every student develop practical English skills.
`;

async function teacherReply(message, conversationHistory = []) {
  const apiKey = process.env.AI_API_KEY;
  const apiUrl = process.env.AI_API_URL;
  const model = process.env.AI_MODEL;

  if (!apiKey || !apiUrl || !model) {
    throw new Error("AI provider configuration is missing.");
  }

  const history = Array.isArray(conversationHistory)
    ? conversationHistory
        .filter(item =>
          ["user", "assistant"].includes(item.role) &&
          typeof item.content === "string"
        )
        .slice(-12)
        .map(item => ({
          role: item.role,
          content: item.content
        }))
    : [];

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
        ...history,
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
    "Sorry, I couldn't respond. Please try again.";
}

module.exports = teacherReply;

