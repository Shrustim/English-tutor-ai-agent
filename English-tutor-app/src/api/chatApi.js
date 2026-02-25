export async function sendChatMessage({ baseUrl, sessionId, message, userLevel }) {
  const url = `${baseUrl}/v1/chat`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, message, userLevel }),
  });

  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(
      `API returned non-JSON response.\nStatus: ${res.status}\nBody: ${text?.slice(0, 500)}`
    );
  }

  if (!res.ok) {
    const msg =
      data?.message ||
      data?.error ||
      `Request failed with status ${res.status}`;
    throw new Error(msg);
  }

  // Expected shape:
  // { sessionId, corrected, explanation, nextTopic, followUpQuestion, meta: {finishReason} }
  return data;
}