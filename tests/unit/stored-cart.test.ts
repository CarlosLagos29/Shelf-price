import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearStoredCarts, readStoredCart } from "@/front/hooks/useStoredCart";

const ID = "0192f3a4-1b2c-7d8e-9f01-23456789abcd";
const HOUR = 60 * 60 * 1000;
const NOW = new Date("2026-12-10T15:00:00Z").getTime();

function memoryStorage() {
  const store: Record<string, string> = {};
  Object.defineProperties(store, {
    getItem: { value: (key: string) => (Object.hasOwn(store, key) ? store[key] : null) },
    setItem: { value: (key: string, value: string) => (store[key] = String(value)) },
    removeItem: { value: (key: string) => delete store[key] },
  });
  return store;
}

function save(key: string, savedAt: number, items: unknown = [{ id: ID, quantity: 2 }]) {
  localStorage.setItem(key, JSON.stringify({ savedAt, items }));
}

beforeEach(() => {
  vi.stubGlobal("localStorage", memoryStorage());
  vi.useFakeTimers({ now: NOW });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("readStoredCart", () => {
  it("lee una venta guardada vigente", () => {
    save("shelf-cart:u1", NOW - HOUR);
    expect(readStoredCart("shelf-cart:u1")).toEqual([{ id: ID, quantity: 2 }]);
  });

  it("descarta una venta de más de 4 h", () => {
    save("shelf-cart:u1", NOW - 4 * HOUR - 1);
    expect(readStoredCart("shelf-cart:u1")).toBeNull();
  });

  it.each([
    ["sin datos", null],
    ["JSON roto", "no es json"],
    ["sin savedAt", JSON.stringify({ items: [] })],
  ])("devuelve null con %s", (_, raw) => {
    if (raw !== null) localStorage.setItem("shelf-cart:u1", raw);
    expect(readStoredCart("shelf-cart:u1")).toBeNull();
  });

  it.each([
    ["id inválido", [{ id: "x", quantity: 1 }]],
    ["cantidad 0", [{ id: ID, quantity: 0 }]],
    ["cantidad 1000", [{ id: ID, quantity: 1000 }]],
  ])("rechaza una venta con %s", (label, items) => {
    save("shelf-cart:u1", NOW, items);
    expect(readStoredCart("shelf-cart:u1"), label).toBeNull();
  });
});

describe("clearStoredCarts", () => {
  it("deja solo la venta vigente del usuario actual", () => {
    save("shelf-cart:u1", NOW);
    save("shelf-cart:u2", NOW);
    save("shelf-cart:u1-viejo", NOW - 5 * HOUR);
    localStorage.setItem("otra-cosa", "sigue");

    clearStoredCarts("u1");

    expect(Object.keys(localStorage).sort()).toEqual(["otra-cosa", "shelf-cart:u1"]);
  });

  it("borra también la propia si está vencida", () => {
    save("shelf-cart:u1", NOW - 5 * HOUR);
    clearStoredCarts("u1");
    expect(Object.keys(localStorage)).toEqual([]);
  });

  it("sin usuario (al salir) borra todas", () => {
    save("shelf-cart:u1", NOW);
    save("shelf-cart:u2", NOW);
    clearStoredCarts();
    expect(Object.keys(localStorage)).toEqual([]);
  });
});
