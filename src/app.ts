import express from "express";
import type { Db } from "mongodb";

import { correlationIdMiddleware } from "./shared/middleware/correlationId";
import { requestLogger } from "./shared/logger/requestLogger";
import { jwtMockMiddleware } from "./shared/middleware/auth";
import { errorHandler } from "./shared/middleware/errorHandler";

import { MongoReadingRepository } from "./modules/readings/infrastructure/mongo/MongoReadingRepository";
import { HttpWebhookPublisher } from "./modules/readings/infrastructure/webhook/HttpWebhookPublisher";
import { IngestReadingUseCase } from "./modules/readings/application/IngestReadingUseCase";
import { GetPumpReadingsUseCase } from "./modules/readings/application/GetPumpReadingsUseCase";
import { ReadingsController } from "./modules/readings/presentation/ReadingsController";
import { createReadingsRouter } from "./modules/readings/presentation/readings.routes";
import { setupSwagger } from "./config/swagger";

export const createApp = (db: Db, webhookUrl: string) => {
  const app = express();

  app.use(express.json({ limit: "1mb" }));

  // Swagger UI at /api-docs
  setupSwagger(app);

  app.use(correlationIdMiddleware);
  app.use(requestLogger);

  app.use(jwtMockMiddleware);

  const readingRepository = new MongoReadingRepository(db);
  const webhookPublisher = new HttpWebhookPublisher(webhookUrl, requestLogger.logger);

  const ingestUseCase = new IngestReadingUseCase(readingRepository, webhookPublisher);
  const getReadingsUseCase = new GetPumpReadingsUseCase(readingRepository);
  const controller = new ReadingsController(ingestUseCase, getReadingsUseCase);

  app.use(createReadingsRouter(controller));

  app.use(errorHandler);

  return app;
};