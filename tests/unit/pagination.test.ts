import { describe, expect, it } from "vitest";
import { PAGE_SIZE, pageWindow, paginate, parsePage, readParam } from "@/common/pagination";

describe("readParam", () => {
  it("devuelve el string o vacío", () => {
    expect(readParam("coca")).toBe("coca");
    expect(readParam(undefined)).toBe("");
    expect(readParam(["a", "b"])).toBe("");
  });
});

describe("parsePage", () => {
  it.each([
    ["2", 2],
    ["1", 1],
    [undefined, 1],
    ["", 1],
    ["0", 1],
    ["-3", 1],
    ["1.5", 1],
    ["abc", 1],
    ["1e400", 1],
    [["2", "3"], 1],
  ])("%j → %i", (value, expected) => {
    expect(parsePage(value)).toBe(expected);
  });
});

describe("pageWindow", () => {
  it("calcula skip y take de la página pedida", () => {
    expect(pageWindow(45, 2)).toEqual({ page: 2, skip: PAGE_SIZE, take: PAGE_SIZE });
  });

  it("ajusta una página fuera de rango a la última", () => {
    expect(pageWindow(45, 9)).toEqual({ page: 3, skip: 2 * PAGE_SIZE, take: PAGE_SIZE });
  });

  it("sin elementos queda en la página 1", () => {
    expect(pageWindow(0, 5)).toEqual({ page: 1, skip: 0, take: PAGE_SIZE });
  });
});

describe("paginate", () => {
  const items = Array.from({ length: 45 }, (_, i) => i + 1);

  it("corta la página pedida y devuelve el total", () => {
    const page = paginate(items, 3);
    expect(page.page).toBe(3);
    expect(page.total).toBe(45);
    expect(page.items).toEqual([41, 42, 43, 44, 45]);
  });

  it("una página exacta no deja una página vacía al final", () => {
    expect(paginate(items.slice(0, 40), 3)).toMatchObject({ page: 2, total: 40 });
  });
});
