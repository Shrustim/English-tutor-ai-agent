const STORAGE_KEY = "englishTutorChat.sessions.v1";

/**
 * We store sessions temporarily in sessionStorage:
 * {
 *   activeSessionId: string,
 *   sessions: {
 *     [sessionId]: { id, title, createdAt, userLevel, messages: [...] }
 *   }
 * }
 */

export function loadAppState() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveAppState(state) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}