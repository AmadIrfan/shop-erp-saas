/**
 * Local-time date/time formatters avoiding UTC/+5h drift.
 */

function parseLocalSafe(value: string | Date | number): Date {
  if (value instanceof Date) return value;
  if (typeof value === "number") return new Date(value);
  const trimmed = String(value).trim();
  // If string lacks timezone offset/Z, treat it as local wall-clock time
  if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(trimmed) && !/[Z+-]\d{2}:?\d{2}$|Z$/.test(trimmed)) {
    return new Date(trimmed.replace(" ", "T"));
  }
  return new Date(trimmed);
}

export function formatLocalDateTime(value?: string | Date | number | null): string {
  if (!value) return "—";
  const d = parseLocalSafe(value);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function formatLocalDate(value?: string | Date | number | null): string {
  if (!value) return "—";
  const d = parseLocalSafe(value);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(d);
}

export function formatLocalTime(value?: string | Date | number | null): string {
  if (!value) return "—";
  const d = parseLocalSafe(value);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}
