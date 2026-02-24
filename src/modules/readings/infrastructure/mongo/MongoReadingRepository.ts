import type { Collection, Db } from "mongodb";
import type { ReadingRepository } from "../../ports/ReadingRepository";
import type { PumpReading } from "../../domain/PumpReading";
import { logger } from "../../../../shared/logger/logger";

export class MongoReadingRepository implements ReadingRepository {
  private readonly collection: Collection<PumpReading>;

  constructor(db: Db) {
    this.collection = db.collection<PumpReading>("pump_readings");
    // Ensure indexes for efficient querying
    this.collection.createIndex({ tenantId: 1, pumpId: 1, timestamp: 1 }).catch((err) => {
      // Use logger if available, otherwise fallback to console.error
      if (typeof logger !== 'undefined') {
        logger.error({ err }, "mongo_index_creation_failed");
      } else {
        // eslint-disable-next-line no-console
        console.error("mongo_index_creation_failed", err);
      }
    });
  }

  async insertReading(reading: PumpReading): Promise<string> {
    const result = await this.collection.insertOne(reading);
    return result.insertedId.toString();
  }
}