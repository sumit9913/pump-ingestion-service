export type PumpReading = {
  tenantId: string;
  pumpId: string;
  timestamp: string;
  status?: string;
  metrics: Record<string, unknown>;
  receivedAt: string;
};