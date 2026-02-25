import express from "express";
import cors from "cors";
import helmet from "helmet";
import pinoHttp from "pino-http";

import { logger } from "./utils/logger.js";
import { requestId } from "./utils/requestId.js";
import { chatRoutes } from "./routes/chat.routes.js";
import { notFound } from "./middlewares/notFound.js";
import { errorHandler } from "./middlewares/errorHandler.js";

export const app = express();

app.use(helmet());
app.use(cors({ origin: true }));
app.use(express.json({ limit: "1mb" }));

app.use(requestId());
app.use(pinoHttp({ logger }));

app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/v1/chat", chatRoutes);

app.use(notFound);
app.use(errorHandler);