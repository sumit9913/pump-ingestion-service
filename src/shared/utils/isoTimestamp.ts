export const isValidIsoTimestamp = (value: unknown): value is string => {
  if (typeof value !== "string") return false;

  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return false;

  return value.includes("T") && (value.endsWith("Z") || /[+-]\d{2}:\d{2}$/.test(value));
};