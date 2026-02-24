import type { PumpReading } from "../domain/PumpReading";

export interface ReadingRepository {
  insertReading(reading: PumpReading): Promise<string>;
}