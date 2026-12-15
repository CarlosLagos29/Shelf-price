import { describe, expect, it } from "vitest";
import { productInputSchema } from "@/common/schemas/product";
import { cartProductIdsSchema, createSaleSchema, SALE_MAX_ITEMS } from "@/common/schemas/sale";

const ID_A = "0192f3a4-1b2c-7d8e-9f01-23456789abcd";
const ID_B = "0192f3a4-1b2c-7d8e-9f01-23456789abce";

function priceError(price: string) {
  const result = productInputSchema.safeParse({ name: "Coca 500", price });
  return result.success ? null : result.error.issues.map((issue) => issue.message);
}

describe("productInputSchema", () => {
  it.each([
    ["1500", "1500"],
    ["1500,50", "1500.50"],
    ["1500.5", "1500.5"],
    [" 99 ", "99"],
    ["9999999999,99", "9999999999.99"],
  ])("precio %j → %j", (price, expected) => {
    expect(productInputSchema.parse({ name: "x", price }).price).toBe(expected);
  });

  it("recorta el nombre y lo exige", () => {
    expect(productInputSchema.parse({ name: "  Coca  ", price: "1" }).name).toBe("Coca");
    expect(productInputSchema.safeParse({ name: "   ", price: "1" }).success).toBe(false);
  });

  it.each([
    ["", "Ingresá el precio."],
    ["abc", "El precio solo puede tener números y una coma o punto para los centavos."],
    ["1.500,50", "El precio solo puede tener números y una coma o punto para los centavos."],
    ["-5", "El precio solo puede tener números y una coma o punto para los centavos."],
    [
      "1500,555",
      "El precio puede tener hasta 2 decimales. No uses punto para los miles: 1500 o 1500,50.",
    ],
    ["12345678901", "El precio es demasiado alto."],
    ["0", "El precio tiene que ser mayor a 0."],
    ["0,00", "El precio tiene que ser mayor a 0."],
  ])("precio %j da un solo error: %s", (price, message) => {
    expect(priceError(price)).toEqual([message]);
  });
});

describe("createSaleSchema", () => {
  const valid = { items: [{ productId: ID_A, quantity: 2 }], expectedTotal: "3200.00" };

  it("acepta una venta válida", () => {
    expect(createSaleSchema.safeParse(valid).success).toBe(true);
  });

  it.each([
    ["vacía", { ...valid, items: [] }],
    ["cantidad 0", { ...valid, items: [{ productId: ID_A, quantity: 0 }] }],
    ["cantidad decimal", { ...valid, items: [{ productId: ID_A, quantity: 1.5 }] }],
    ["cantidad 1000", { ...valid, items: [{ productId: ID_A, quantity: 1000 }] }],
    ["id inválido", { ...valid, items: [{ productId: "x", quantity: 1 }] }],
    [
      "productos repetidos",
      {
        ...valid,
        items: [
          { productId: ID_A, quantity: 1 },
          { productId: ID_A, quantity: 2 },
        ],
      },
    ],
    ["total sin decimales", { ...valid, expectedTotal: "3200" }],
    ["total con coma", { ...valid, expectedTotal: "3200,00" }],
  ])("rechaza: %s", (_, input) => {
    expect(createSaleSchema.safeParse(input).success).toBe(false);
  });

  it("acepta productos distintos", () => {
    const items = [
      { productId: ID_A, quantity: 1 },
      { productId: ID_B, quantity: 999 },
    ];
    expect(createSaleSchema.safeParse({ ...valid, items }).success).toBe(true);
  });
});

describe("cartProductIdsSchema", () => {
  it("acepta ids válidos hasta el máximo", () => {
    expect(cartProductIdsSchema.safeParse([ID_A, ID_B]).success).toBe(true);
    expect(cartProductIdsSchema.safeParse([]).success).toBe(true);
  });

  it("rechaza ids inválidos o demasiados", () => {
    expect(cartProductIdsSchema.safeParse(["x"]).success).toBe(false);
    expect(cartProductIdsSchema.safeParse(Array(SALE_MAX_ITEMS + 1).fill(ID_A)).success).toBe(
      false,
    );
  });
});
