import { env } from "../config/env.js";
import { englishTutorAgent } from "../services/englishTutorAgent.js";

export const chatController = {
  reply: async (req, res, next) => {
    try {
      const { sessionId, message, userLevel } = req.validated.body;

      if (message.length > env.MAX_INPUT_CHARS) {
        return res.status(400).json({
          error: "INPUT_TOO_LARGE",
          maxChars: env.MAX_INPUT_CHARS
        });
      }

      const result = await englishTutorAgent.handleTurn({
        sessionId,
        userMessage: message,
        userLevel
      });
      console.log("Agent response:", result);
      return res.json(result);
    } catch (err) {
      next(err);
    }
  }
};