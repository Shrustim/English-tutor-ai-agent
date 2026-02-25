// geminiClient.js
import { env } from "../config/env.js";
import { parseGeminiJSON, IncompleteJsonError } from "../utils/parseGeminiJson.js";

/**
 * Expected JSON shape for your English tutor agent.
 * This uses the REST "responseSchema" (OpenAPI-subset style) supported by Gemini API. :contentReference[oaicite:3]{index=3}
 */
const ENGLISH_TUTOR_SCHEMA = {
  type: "OBJECT",
  properties: {
    corrected: { type: "STRING" },
    explanation: { type: "STRING" },
    topic: { type: "STRING" },
    followUpQuestion: { type: "STRING" }
  },
  required: ["corrected", "explanation", "topic", "followUpQuestion"]
};

function extractText(data) {
  return (
    data?.candidates?.[0]?.content?.parts
      ?.map((p) => p?.text)
      .filter(Boolean)
      .join("") ?? ""
  );
}

function extractFinishReason(data) {
  return data?.candidates?.[0]?.finishReason ?? null;
}

/**
 * Calls Gemini REST generateContent.
 * Uses JSON-mode + schema to reduce invalid JSON outputs.
 */
async function callGeminiOnce({ contents, generationConfig }) {
  if (!env.GEMINI_API_KEY) {
    const e = new Error("GEMINI_API_KEY is missing");
    e.statusCode = 500;
    throw e;
  }

  // ✅ Official docs show v1beta endpoint for generateContent. :contentReference[oaicite:4]{index=4}
  const base = env.GEMINI_BASE_URL?.includes("/v1beta")
    ? env.GEMINI_BASE_URL
    : "https://generativelanguage.googleapis.com/v1beta";

  const url = `${base}/models/${env.GEMINI_MODEL}:generateContent`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": env.GEMINI_API_KEY
    },
    body: JSON.stringify({
      contents,
      generationConfig
    })
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error("Gemini API error");
    err.statusCode = 502;
    err.details = { status: res.status, data };
    throw err;
  }

  return data;
}

export async function geminiGenerateContent({ contents, generationConfig = {} }) {
  // ✅ Use JSON mode + schema (most reliable way). :contentReference[oaicite:5]{index=5}
  const baseConfig = {
    temperature: 0.2,
    maxOutputTokens: 1024,
    responseMimeType: "application/json",
    responseSchema: ENGLISH_TUTOR_SCHEMA,
    candidateCount: 1,
    ...generationConfig
  };

  // Attempt 1
  const data1 = await callGeminiOnce({ contents, generationConfig: baseConfig });
  const text1 = extractText(data1);
  const finish1 = extractFinishReason(data1);

  let json1 = null;
  try {
    json1 = parseGeminiJSON(text1);
    return { raw: data1, text: text1, json: json1, finishReason: finish1 };
  } catch (err) {
    // If it wasn't incomplete JSON, don't retry blindly
    const isIncomplete = err instanceof IncompleteJsonError;
    if (!isIncomplete) {
      err.statusCode = err.statusCode || 500;
      err.details = { finishReason: finish1, sample: text1.slice(0, 200) };
      throw err;
    }

    // ✅ Retry once: make prompt stricter and give more room
    // Also: keep output short by reminding model to be concise.
    const retryContents = [
      ...contents,
      {
        role: "user",
        parts: [
          {
            text:
              "Your previous JSON output was cut off. " +
              "Regenerate the FULL JSON object again, strictly matching the schema. " +
              "Do not include markdown. Keep strings short."
          }
        ]
      }
    ];

    const data2 = await callGeminiOnce({
      contents: retryContents,
      generationConfig: {
        ...baseConfig,
        maxOutputTokens: Math.max(baseConfig.maxOutputTokens, 1536)
      }
    });

    const text2 = extractText(data2);
    const finish2 = extractFinishReason(data2);

    const json2 = parseGeminiJSON(text2); // if this fails, bubble up
    return { raw: data2, text: text2, json: json2, finishReason: finish2 };
  }
}