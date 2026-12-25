const monthShortFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
});

function toDate(value: Date | string): Date {
  return value instanceof Date ? value : new Date(value);
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function formatYear(value: Date | string): string {
  return String(toDate(value).getUTCFullYear());
}

export function formatIsoDate(value: Date | string): string {
  const date = toDate(value);
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
}

export function formatDotDate(value: Date | string): string {
  const date = toDate(value);
  return `${date.getUTCFullYear()}.${pad2(date.getUTCMonth() + 1)}.${pad2(date.getUTCDate())}`;
}

export function formatShortDate(value: Date | string): string {
  const date = toDate(value);
  return `${monthShortFormatter.format(date)} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

export function formatMonthYear(value: Date | string): string {
  const date = toDate(value);
  return `${monthShortFormatter.format(date)},${date.getUTCFullYear()}`;
}

export function formatLogTimestamp(value: Date | string): string {
  const date = toDate(value);
  return `${formatDotDate(date)}.${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}.UTC`;
}
