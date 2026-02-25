import type { PumpReading } from "../domain/PumpReading";

export type StoredPumpReading = PumpReading & { id: string };

export interface ReadingRepository {
  insertReading(reading: PumpReading): Promise<string>;
  getReadingsForPump(tenantId: string, pumpId: string): Promise<StoredPumpReading[]>;
}