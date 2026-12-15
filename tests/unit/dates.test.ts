import { describe, expect, it } from "vitest";
import {
  addDays,
  dayRangeUtc,
  formatLongDay,
  formatTime,
  isValidDay,
  todayInTZ,
  zonedMidnightToUtc,
} from "@/common/dates";

describe("isValidDay", () => {
  it.each(["2026-12-10", "2024-02-29", "2026-01-01"])("%s es válido", (day) => {
    expect(isValidDay(day)).toBe(true);
  });

  it.each(["2026-02-29", "2026-02-31", "2026-13-01", "2026-12-1", "hoy", ""])(
    "%j no es válido",
    (day) => {
      expect(isValidDay(day)).toBe(false);
    },
  );
});

describe("addDays", () => {
  it.each([
    ["2026-12-10", 1, "2026-12-11"],
    ["2026-12-31", 1, "2027-01-01"],
    ["2027-01-01", -1, "2026-12-31"],
    ["2024-02-28", 1, "2024-02-29"],
    ["2026-02-28", 1, "2026-03-01"],
  ])("%s %+i → %s", (day, amount, expected) => {
    expect(addDays(day, amount)).toBe(expected);
  });
});

describe("zonedMidnightToUtc y dayRangeUtc", () => {
  it("la medianoche argentina es las 03:00 UTC", () => {
    expect(zonedMidnightToUtc("2026-12-10").toISOString()).toBe("2026-12-10T03:00:00.000Z");
  });

  it("el rango va de medianoche a medianoche", () => {
    const { start, end } = dayRangeUtc("2026-12-31");
    expect(start.toISOString()).toBe("2026-12-31T03:00:00.000Z");
    expect(end.toISOString()).toBe("2027-01-01T03:00:00.000Z");
  });

  it("respeta el horario de verano de 2009 (-2)", () => {
    expect(zonedMidnightToUtc("2009-01-15").toISOString()).toBe("2009-01-15T02:00:00.000Z");
  });
});

describe("todayInTZ", () => {
  it("antes de las 03:00 UTC todavía es el día anterior en Argentina", () => {
    expect(todayInTZ(new Date("2026-12-10T02:59:00Z"))).toBe("2026-12-09");
    expect(todayInTZ(new Date("2026-12-10T03:00:00Z"))).toBe("2026-12-10");
  });
});

describe("formatTime y formatLongDay", () => {
  it("muestra la hora argentina", () => {
    expect(formatTime("2026-12-10T02:59:00Z")).toBe("23:59");
  });

  it("muestra el día largo en español", () => {
    expect(formatLongDay("2026-12-10")).toBe("jueves, 10 de diciembre de 2026");
  });
});
