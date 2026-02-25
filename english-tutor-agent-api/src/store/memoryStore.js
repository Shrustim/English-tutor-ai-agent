import { ConversationStore } from "./conversationStore.js";

export class MemoryStore extends ConversationStore {
  constructor() {
    super();
    this.sessions = new Map(); // sessionId -> array of messages
  }

  async getMessages(sessionId) {
    return this.sessions.get(sessionId) ?? [];
  }

  async appendMessage(sessionId, message) {
    const arr = this.sessions.get(sessionId) ?? [];
    arr.push(message);
    // keep last N turns to control token usage
    const MAX = 20;
    this.sessions.set(sessionId, arr.slice(-MAX));
  }

  async clear(sessionId) {
    this.sessions.delete(sessionId);
  }
}