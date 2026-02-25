import { v4 as uuidv4 } from "uuid";

export function createSessionId() {
  // Your API sample uses "user-123456". We'll keep similar style:
  return `user-${uuidv4()}`;
}