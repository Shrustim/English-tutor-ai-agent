/**
 * Swap this later with Redis/Postgres without changing agent logic.
 */
export class ConversationStore {
  async getMessages(sessionId) {
    throw new Error("Not implemented");
  }
  async appendMessage(sessionId, message) {
    throw new Error("Not implemented");
  }
  async clear(sessionId) {
    throw new Error("Not implemented");
  }
}