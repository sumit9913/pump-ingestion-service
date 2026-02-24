import type { Request, Response, NextFunction } from "express";
import { randomUUID } from "crypto";

export const correlationIdMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const incoming = req.header("x-correlation-id");
  const correlationId = (incoming && incoming.trim().length > 0) ? incoming : randomUUID();

  (req as Request & { correlationId: string }).correlationId = correlationId;
  res.setHeader("x-correlation-id", correlationId);

  next();
};