import type { Request, Response } from "express";
import type { IngestReadingUseCase } from "../application/IngestReadingUseCase";
import type { GetPumpReadingsUseCase } from "../application/GetPumpReadingsUseCase";

export class ReadingsController {
  constructor(
    private readonly ingestUseCase: IngestReadingUseCase,
    private readonly getPumpReadingsUseCase: GetPumpReadingsUseCase
  ) {}

  getReadings = async (req: Request, res: Response): Promise<void> => {
    const pumpIdParam = req.params["pumpId"];
    const pumpId = Array.isArray(pumpIdParam) ? pumpIdParam[0] : pumpIdParam;
    if (!pumpId) {
      res.status(400).json({ error: "pumpId is required" });
      return;
    }

    const tenantId = req.header("x-tenant-id");
    if (!tenantId) {
      res.status(400).json({ error: "x-tenant-id header is required" });
      return;
    }

    const readings = await this.getPumpReadingsUseCase.execute({ tenantId, pumpId });
    res.status(200).json({ readings });
  };

  postReading = async (req: Request, res: Response): Promise<void> => {
    const pumpIdParam = req.params["pumpId"];
    const pumpId = Array.isArray(pumpIdParam) ? pumpIdParam[0] : pumpIdParam;
    if (!pumpId) {
      res.status(400).json({ error: "pumpId is required" });
      return;
    }

    const tenantId = req.header("x-tenant-id");
    if (!tenantId) {
      res.status(400).json({ error: "x-tenant-id header is required" });
      return;
    }

    if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
      res.status(400).json({ error: "Body must be a JSON object" });
      return;
    }

    // Validate timestamp
    const payload = req.body as Record<string, unknown>;
    const timestamp = payload["timestamp"];
    if (typeof timestamp !== "string" || isNaN(Date.parse(timestamp))) {
      res.status(400).json({ error: "Payload must contain a valid ISO timestamp field" });
      return;
    }

    const receivedAtIso = new Date().toISOString();

    const correlationId = (req as Request & { correlationId?: string }).correlationId ?? "";

    const result = await this.ingestUseCase.execute({
      tenantId: tenantId as string,
      pumpId: pumpId as string,
      payload,
      receivedAtIso,
      correlationId
    });

    res.status(201).json({ id: result.id });
  };
}