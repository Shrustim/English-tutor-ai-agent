import { Router } from "express";
import { z } from "zod";
import { validate } from "../middlewares/validate.js";
import { chatController } from "../controllers/chat.controller.js";

export const chatRoutes = Router();

const ChatRequestSchema = z.object({
  body: z.object({
    sessionId: z.string().min(6).max(128),
    message: z.string().min(1).max(4000),
    userLevel: z.enum(["beginner", "intermediate", "advanced"]).optional()
  })
});

chatRoutes.post("/", validate(ChatRequestSchema), chatController.reply);