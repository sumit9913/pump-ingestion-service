import type { Request, Response, NextFunction } from "express";

export const jwtMockMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.header("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice("Bearer ".length) : null;

  if (token !== "valid-admin-token") {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  next();
};