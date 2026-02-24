export interface WebhookPublisher {
  publishCritical(payload: unknown): Promise<void>;
}