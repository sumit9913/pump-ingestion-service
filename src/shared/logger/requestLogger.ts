import pinoHttp from "pino-http";
import type { Request } from "express";
import { logger } from "./logger";

export const requestLogger = pinoHttp({
  logger,
  customProps: (req: Request) => {
    const correlationId = (req as Request & { correlationId?: string }).correlationId ?? "missing";
    return { correlation_id: correlationId };
  }
});