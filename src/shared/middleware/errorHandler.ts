import type { Request, Response, NextFunction } from "express";
import { logger } from "../logger/logger";

export const errorHandler = (err: unknown, req: Request, res: Response, _next: NextFunction): void => {
  const correlationId = (req as Request & { correlationId?: string }).correlationId ?? "missing";
  const message = err instanceof Error ? err.message : "Unknown error";
  const isValidation = message.startsWith("VALIDATION_ERROR:");

  logger.error({ correlation_id: correlationId, err }, "request_failed");

  res.status(isValidation ? 400 : 500).json({
    error: isValidation ? message.replace("VALIDATION_ERROR:", "").trim() : "Internal Server Error",
    correlation_id: correlationId
  });
};