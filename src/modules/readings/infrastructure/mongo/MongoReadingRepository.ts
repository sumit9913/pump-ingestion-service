import type { Collection, Db, WithId } from "mongodb";
import type { ReadingRepository, StoredPumpReading } from "../../ports/ReadingRepository";
import type { PumpReading } from "../../domain/PumpReading";
import { logger } from "../../../../shared/logger/logger";

export class MongoReadingRepository implements ReadingRepository {
  private readonly collection: Collection<PumpReading>;

  constructor(db: Db) {
    this.collection = db.collection<PumpReading>("pump_readings");
    // Ensure indexes for efficient querying (stable fields only; metrics are dynamic)
    void Promise.all([
      this.collection.createIndex({ tenantId: 1, pumpId: 1, timestamp: -1 }),
      this.collection.createIndex({ tenantId: 1, status: 1, timestamp: -1 })
    ]).catch((err) => {
      logger.error({ err }, "mongo_index_creation_failed");
    });
  }

  async insertReading(reading: PumpReading): Promise<string> {
    const result = await this.collection.insertOne(reading);
    return result.insertedId.toString();
  }

  async getReadingsForPump(tenantId: string, pumpId: string): Promise<StoredPumpReading[]> {
    const docs: WithId<PumpReading>[] = await this.collection
      .find({ tenantId, pumpId })
      .sort({ timestamp: -1 })
      .toArray();

    return docs.map((doc) => {
      const base = {
        id: doc._id.toString(),
        tenantId: doc.tenantId,
        pumpId: doc.pumpId,
        timestamp: doc.timestamp,
        metrics: doc.metrics,
        receivedAt: doc.receivedAt
      };

      return doc.status ? { ...base, status: doc.status } : base;
    });
  }
}