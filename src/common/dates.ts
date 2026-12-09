export const TZ = "America/Argentina/Buenos_Aires";

const partsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: TZ,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

const timeFormatter = new Intl.DateTimeFormat("es-AR", {
  timeZone: TZ,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const longDayFormatter = new Intl.DateTimeFormat("es-AR", {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

export const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function zonedParts(date: Date) {
  const parts = Object.fromEntries(
    partsFormatter.formatToParts(date).map((part) => [part.type, part.value]),
  );
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
  };
}

function offsetMs(date: Date) {
  const p = zonedParts(date);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

function parseDay(day: string) {
  const [year, month, date] = day.split("-").map(Number);
  return { year, month, date };
}

export function isValidDay(day: string) {
  if (!DAY_PATTERN.test(day)) return false;
  const { year, month, date } = parseDay(day);
  const utc = new Date(Date.UTC(year, month - 1, date));
  return (
    utc.getUTCFullYear() === year && utc.getUTCMonth() === month - 1 && utc.getUTCDate() === date
  );
}

export function zonedMidnightToUtc(day: string) {
  const { year, month, date } = parseDay(day);
  const wallAsUtc = Date.UTC(year, month - 1, date);
  const firstGuess = wallAsUtc - offsetMs(new Date(wallAsUtc));
  return new Date(wallAsUtc - offsetMs(new Date(firstGuess)));
}

export function addDays(day: string, amount: number) {
  const { year, month, date } = parseDay(day);
  return new Date(Date.UTC(year, month - 1, date + amount)).toISOString().slice(0, 10);
}

export function dayRangeUtc(day: string) {
  return { start: zonedMidnightToUtc(day), end: zonedMidnightToUtc(addDays(day, 1)) };
}

export function todayInTZ(now = new Date()) {
  const p = zonedParts(now);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

export function formatTime(date: Date | string) {
  return timeFormatter.format(new Date(date));
}

export function formatLongDay(day: string) {
  const { year, month, date } = parseDay(day);
  return longDayFormatter.format(new Date(Date.UTC(year, month - 1, date)));
}
