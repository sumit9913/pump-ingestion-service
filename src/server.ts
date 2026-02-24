import { createMongoClient } from "./modules/readings/infrastructure/mongo/mongoClient";
import { createApp } from "./app";
import { logger } from "./shared/logger/logger";

const main = async (): Promise<void> => {
  const mongoUri = process.env.MONGO_URI ?? "mongodb://localhost:27017";
  const dbName = process.env.DB_NAME ?? "pump_cloud";
  const webhookUrl = process.env.WEBHOOK_URL ?? "https://webhook.site/your-mock-url";
  const port = Number(process.env.PORT ?? "3000");

  const client = await createMongoClient(mongoUri);
  const db = client.db(dbName);
    logger.info({ mongoUri, dbName }, "mongodb_connected");

  const app = createApp(db, webhookUrl);

  app.listen(port, () => {
    logger.info({ port }, "server_started");
  });
};

void main();