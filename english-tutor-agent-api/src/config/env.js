import dotenv from "dotenv";
dotenv.config();

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? "development",
  PORT: Number(process.env.PORT ?? 3000),

  GEMINI_API_KEY: process.env.GEMINI_API_KEY ?? "",
  GEMINI_MODEL: process.env.GEMINI_MODEL ?? "gemini-2.5-flash",
  GEMINI_BASE_URL: process.env.GEMINI_BASE_URL ?? "https://generativelanguage.googleapis.com/v1",

  MAX_INPUT_CHARS: Number(process.env.MAX_INPUT_CHARS ?? 2000)
};