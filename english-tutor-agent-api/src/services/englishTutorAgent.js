// englishTutorAgent.js
import { z } from "zod";
import { geminiGenerateContent } from "./geminiClient.js";
import { MemoryStore } from "../store/memoryStore.js";

const store = new MemoryStore();

const AgentResponseSchema = z.object({
  corrected: z.string().min(1),
  explanation: z.string().min(1),
  topic: z.string().min(1),
  followUpQuestion: z.string().min(1)
});

function buildSystemInstruction(userLevel = "intermediate") {
  return `
You are an English conversation tutor agent.

TASK:
- Correct the user's grammar politely.
- Explain the correction briefly.
- Ask ONE follow-up question on a DIFFERENT topic (to keep practice going).

RULES:
- Return ONLY a JSON object that matches the schema.
- No markdown. No code fences.
- Keep responses short.

LEVEL: ${userLevel}

Allowed topics: daily life, travel, work, hobbies, food, movies, technology, health, education, family, shopping.
`;
}

function toGeminiContents(history, userMessage, systemText) {
  const contents = [];

  contents.push({
    role: "user",
    parts: [{ text: systemText }]
  });

  // ✅ Keep only last few turns to avoid token pressure / truncation
  const trimmed = history.slice(-6);
  for (const msg of trimmed) {
    contents.push({
      role: msg.role,
      parts: [{ text: msg.text }]
    });
  }

  contents.push({
    role: "user",
    parts: [{ text: `User message: ${userMessage}` }]
  });

  contents.push({
    role: "user",
    parts: [{ text: "Return ONLY the JSON object now." }]
  });

  return contents;
}

export const englishTutorAgent = {
  async handleTurn({ sessionId, userMessage, userLevel }) {
    const history = await store.getMessages(sessionId);

    const systemText = buildSystemInstruction(userLevel);
    const contents = toGeminiContents(history, userMessage, systemText);

    const { json, finishReason } = await geminiGenerateContent({
      contents,
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 1024
      }
    });

    const validated = AgentResponseSchema.parse(json);

    await store.appendMessage(sessionId, { role: "user", text: userMessage });
    await store.appendMessage(sessionId, {
      role: "model",
      text: JSON.stringify(validated)
    });

    return {
      sessionId,
      corrected: validated.corrected,
      explanation: validated.explanation,
      nextTopic: validated.topic,
      followUpQuestion: validated.followUpQuestion,
      meta: { finishReason } // useful for debugging
    };
  }
};