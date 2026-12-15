import { describe, expect, it } from "vitest";
import { centsToAmount, formatARS, toCents } from "@/common/money";

describe("toCents", () => {
  it.each([
    ["1500", 150000],
    ["1500.5", 150050],
    ["1500.50", 150050],
    ["0.1", 10],
    ["0.07", 7],
    ["9999999999.99", 999999999999],
  ])("%s → %i", (amount, cents) => {
    expect(toCents(amount)).toBe(cents);
  });

  it("suma sin errores de float", () => {
    expect(toCents("0.1") + toCents("0.2")).toBe(30);
  });
});

describe("centsToAmount", () => {
  it.each([
    [150050, "1500.50"],
    [7, "0.07"],
    [0, "0.00"],
    [100, "1.00"],
  ])("%i → %s", (cents, amount) => {
    expect(centsToAmount(cents)).toBe(amount);
  });

  it("es la inversa de toCents", () => {
    expect(centsToAmount(toCents("1234.56"))).toBe("1234.56");
  });
});

describe("formatARS", () => {
  it("formatea en pesos con punto de miles y coma decimal", () => {
    expect(formatARS("1500.5").replace(/\s/g, " ")).toBe("$ 1.500,50");
    expect(formatARS(0).replace(/\s/g, " ")).toBe("$ 0,00");
  });
});
