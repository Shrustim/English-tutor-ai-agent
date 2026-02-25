import { logger } from "../utils/logger.js";

export function errorHandler(err, req, res, next) { // eslint-disable-line
  const status = err.statusCode || 500;

  logger.error(
    { err: { message: err.message, details: err.details }, requestId: req.id },
    "Request failed"
  );

  res.status(status).json({
    error: status >= 500 ? "INTERNAL_ERROR" : "REQUEST_ERROR",
    message: err.message,
    details: err.details
  });
}