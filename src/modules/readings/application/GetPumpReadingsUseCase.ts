import type { ReadingRepository, StoredPumpReading } from "../ports/ReadingRepository";

export type GetPumpReadingsQuery = {
  tenantId: string;
  pumpId: string;
};

export class GetPumpReadingsUseCase {
  constructor(private readonly readingRepository: ReadingRepository) {}

  async execute(query: GetPumpReadingsQuery): Promise<StoredPumpReading[]> {
    return this.readingRepository.getReadingsForPump(query.tenantId, query.pumpId);
  }
}
