/**
 * Local-timezone date/time utilities.
 * Always formats using local wall-clock time instead of UTC (00:00Z).
 */

function toDate(value?: Date | string | number): Date {
  if (value instanceof Date) return value;
  if (value === undefined) return new Date();
  return new Date(value);
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function getLocalDateString(value?: Date | string | number): string {
  const d = toDate(value);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function getLocalFileStamp(value?: Date | string | number): string {
  const d = toDate(value);
  return `${getLocalDateString(d)}_${pad2(d.getHours())}-${pad2(d.getMinutes())}-${pad2(d.getSeconds())}`;
}

export function formatLocalIsoTimestamp(value?: Date | string | number): string {
  const d = toDate(value);
  const offsetMin = -d.getTimezoneOffset();
  const sign = offsetMin >= 0 ? "+" : "-";
  const absOffset = Math.abs(offsetMin);
  const tzHours = pad2(Math.floor(absOffset / 60));
  const tzMins = pad2(absOffset % 60);

  return `${getLocalDateString(d)}T${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}${sign}${tzHours}:${tzMins}`;
}
