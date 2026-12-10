import { z } from "zod";

export const SALE_MAX_QUANTITY = 999;
export const SALE_MAX_ITEMS = 100;

export const createSaleSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.uuid("Producto inválido."),
        quantity: z
          .int("La cantidad tiene que ser un número entero.")
          .min(1, "La cantidad tiene que ser al menos 1.")
          .max(SALE_MAX_QUANTITY, `La cantidad puede ser hasta ${SALE_MAX_QUANTITY}.`),
      }),
    )
    .min(1, "La venta no tiene productos.")
    .max(SALE_MAX_ITEMS, `La venta puede tener hasta ${SALE_MAX_ITEMS} productos distintos.`)
    .refine(
      (items) => new Set(items.map((item) => item.productId)).size === items.length,
      "Hay productos repetidos en la venta.",
    ),
  expectedTotal: z.string().regex(/^\d{1,10}\.\d{2}$/, "El total de la venta no es válido."),
});

export type CreateSaleInput = z.input<typeof createSaleSchema>;

export const cartProductIdsSchema = z.array(z.uuid()).max(SALE_MAX_ITEMS);
