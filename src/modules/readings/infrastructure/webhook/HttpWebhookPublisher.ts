import type { Logger } from "pino";
import type { WebhookPublisher } from "../../ports/WebhookPublisher";
import { RetryQueue } from "./RetryQueue";
import { randomUUID } from "crypto";

export class HttpWebhookPublisher implements WebhookPublisher {
  private readonly retryQueue: RetryQueue;

  constructor(private readonly webhookUrl: string, private readonly logger: Logger) {
    this.retryQueue = new RetryQueue(this.sendOnce.bind(this), logger);
  }

  async publishCritical(payload: unknown): Promise<void> {
    this.retryQueue.enqueue({ id: randomUUID(), payload });
  }

  private async sendOnce(payload: unknown): Promise<void> {
    const response = await fetch(this.webhookUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) throw new Error(`Webhook failed with status ${response.status}`);
  }
}