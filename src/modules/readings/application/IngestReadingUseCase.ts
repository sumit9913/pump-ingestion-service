import type { ReadingRepository } from "../ports/ReadingRepository";
import type { WebhookPublisher } from "../ports/WebhookPublisher";
import type { PumpReading } from "../domain/PumpReading";
import { isValidIsoTimestamp } from "../../../shared/utils/isoTimestamp";

export type IngestReadingCommand = {
  tenantId: string;
  pumpId: string;
  payload: Record<string, unknown>;
  receivedAtIso: string;
  correlationId?: string;
};

export class IngestReadingUseCase {
  constructor(
    private readonly readingRepository: ReadingRepository,
    private readonly webhookPublisher: WebhookPublisher
  ) {}

  async execute(command: IngestReadingCommand): Promise<{ id: string }> {
    const timestamp = command.payload["timestamp"];

    if (!isValidIsoTimestamp(timestamp)) {
      throw new Error("VALIDATION_ERROR: payload.timestamp must be a valid ISO timestamp");
    }

    const status = typeof command.payload["status"] === "string" ? command.payload["status"] : "";

    const { timestamp: _t, status: _s, ...rest } = command.payload;

    const readingBase = {
      tenantId: command.tenantId,
      pumpId: command.pumpId,
      timestamp,
      metrics: rest,
      receivedAt: command.receivedAtIso
    };

    const reading: PumpReading = status ? { ...readingBase, status } : readingBase;

    const id = await this.readingRepository.insertReading(reading);

    if (status === "CRITICAL") {
      await this.webhookPublisher.publishCritical({
        correlation_id: command.correlationId,
        tenantId: command.tenantId,
        pumpId: command.pumpId,
        timestamp,
        status,
        payload: command.payload
      });
    }

    return { id };
  }
}