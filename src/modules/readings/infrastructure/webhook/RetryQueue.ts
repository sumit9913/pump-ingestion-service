import type { Logger } from "pino";

type Job = { id: string; attempt: number; payload: unknown };

export class RetryQueue {
  private readonly pending: Job[] = [];
  private isRunning = false;

  constructor(
    private readonly handler: (payload: unknown) => Promise<void>,
    private readonly logger: Logger,
    private readonly maxAttempts: number = 5
  ) {}

  enqueue(job: Omit<Job, "attempt">): void {
    this.pending.push({ ...job, attempt: 0 });
    void this.run();
  }

  private async run(): Promise<void> {
    if (this.isRunning) return;
    this.isRunning = true;

    try {
      while (this.pending.length > 0) {
        const job = this.pending.shift();
        if (!job) continue;

        try {
          await this.handler(job.payload);
          this.logger.info({ webhook_job_id: job.id }, "webhook_delivered");
        } catch (error) {
          const nextAttempt = job.attempt + 1;

          if (nextAttempt >= this.maxAttempts) {
            this.logger.error({ webhook_job_id: job.id, err: error }, "webhook_dead_letter");
            continue;
          }

          const delayMs = Math.min(60_000, 500 * 2 ** nextAttempt);
          this.logger.warn({ webhook_job_id: job.id, err: error, nextAttempt, delayMs }, "webhook_retry");

          await new Promise<void>((resolve) => setTimeout(resolve, delayMs));
          this.pending.push({ ...job, attempt: nextAttempt });
        }
      }
    } finally {
      this.isRunning = false;
    }
  }
}