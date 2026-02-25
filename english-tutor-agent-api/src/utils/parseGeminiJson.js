// parseGeminiJson.js
export class IncompleteJsonError extends Error {
  constructor(message, partialText) {
    super(message);
    this.name = "IncompleteJsonError";
    this.partialText = partialText;
  }
}

export function parseGeminiJSON(rawText) {
  if (!rawText || typeof rawText !== "string") {
    throw new Error("Empty Gemini response");
  }

  let text = rawText.trim();

  // Remove markdown fences if present: ```json ... ```
  if (text.startsWith("```")) {
    text = text.replace(/^```json\s*/i, "");
    text = text.replace(/^```\s*/i, "");
    text = text.replace(/```$/g, "").trim();
  }

  const start = text.indexOf("{");
  if (start === -1) {
    throw new Error(`No JSON object found in model response: ${text.slice(0, 200)}`);
  }

  // Brace matching with string awareness
  let depth = 0;
  let inString = false;
  let escape = false;
  let end = -1;

  for (let i = start; i < text.length; i++) {
    const ch = text[i];

    if (escape) {
      escape = false;
      continue;
    }
    if (ch === "\\" && inString) {
      escape = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;

    if (ch === "{") depth++;
    if (ch === "}") {
      depth--;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }

  if (end === -1) {
    // JSON was started but never finished -> generation got cut
    const partial = text.slice(start, Math.min(text.length, start + 400));
    throw new IncompleteJsonError(
      "Incomplete JSON from Gemini (no matching closing brace).",
      partial
    );
  }

  const jsonText = text.slice(start, end + 1).trim();

  try {
    return JSON.parse(jsonText);
  } catch (err) {
    // Good debug visibility (do NOT log keys)
    console.error("❌ JSON.parse failed. Extracted JSON:", jsonText);
    throw new Error("Invalid JSON from Gemini");
  }
}