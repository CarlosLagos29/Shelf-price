import { describe, expect, it } from "vitest";
import { capitalizeFirst, matchesSearch, normalizeSearchText } from "@/common/text";

describe("normalizeSearchText", () => {
  it("saca acentos y pasa a minúsculas", () => {
    expect(normalizeSearchText("Café ÁÉÍÓÚ Güemes")).toBe("cafe aeiou guemes");
  });
});

describe("matchesSearch", () => {
  it.each([
    ["Coca 500", "coca500"],
    ["Coca 500", "COCA 500"],
    ["Coca 500", "500 coca"],
    ["Coca 500", "  coca  "],
    ["Café con leche", "cafe"],
    ["Alfajor Jorgito triple", "jorg trip"],
    ["Coca 500", ""],
  ])("%j coincide con %j", (text, query) => {
    expect(matchesSearch(text, query)).toBe(true);
  });

  it.each([
    ["Coca 500", "pepsi"],
    ["Coca 500", "coca 2,25"],
    ["Coca 500", "coca 600"],
  ])("%j no coincide con %j", (text, query) => {
    expect(matchesSearch(text, query)).toBe(false);
  });
});

describe("capitalizeFirst", () => {
  it("pone en mayúscula solo la primera letra", () => {
    expect(capitalizeFirst("coca 500")).toBe("Coca 500");
    expect(capitalizeFirst("ñandú")).toBe("Ñandú");
    expect(capitalizeFirst("")).toBe("");
  });
});
