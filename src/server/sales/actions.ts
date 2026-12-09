"use server";

import { revalidatePath } from "next/cache";
import { formatARS } from "@/common/money";
import { ROUTES } from "@/common/routes";
import { createSaleSchema, type CreateSaleInput } from "@/common/schemas/sale";
import type { CreateSaleResult } from "@/common/types";
import { Prisma } from "@/generated/prisma/client";
import { getAuthorizedUser } from "@/server/auth/guards";
import { prisma } from "@/server/db/prisma";

export async function createSale(input: CreateSaleInput): Promise<CreateSaleResult> {
  const user = await getAuthorizedUser("OWNER", "EMPLOYEE");
  if (!user) return { ok: false, error: "No tenés permiso para hacer esto." };

  const parsed = createSaleSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "La venta no es válida." };
  }
  const { items, expectedTotal } = parsed.data;

  return prisma.$transaction(async (tx): Promise<CreateSaleResult> => {
    const products = await tx.product.findMany({
      where: { id: { in: items.map((item) => item.productId) }, archivedAt: null },
      select: { id: true, name: true, price: true },
    });
    const productsById = new Map(products.map((product) => [product.id, product]));

    const unavailableIds = items
      .map((item) => item.productId)
      .filter((productId) => !productsById.has(productId));
    if (unavailableIds.length > 0) {
      return {
        ok: false,
        code: "UNAVAILABLE",
        error:
          unavailableIds.length === 1
            ? "Un producto de la venta ya no está disponible y se quitó. Revisá la venta y confirmá de nuevo."
            : `${unavailableIds.length} productos de la venta ya no están disponibles y se quitaron. Revisá la venta y confirmá de nuevo.`,
        unavailableIds,
      };
    }

    const lines = items.map((item) => {
      const unitPrice = productsById.get(item.productId)!.price;
      return { ...item, unitPrice };
    });
    const total = lines.reduce(
      (sum, line) => sum.plus(line.unitPrice.times(line.quantity)),
      new Prisma.Decimal(0),
    );

    if (!total.equals(expectedTotal)) {
      return {
        ok: false,
        code: "PRICES_CHANGED",
        error: `Cambiaron precios mientras armabas la venta. El total ahora es ${formatARS(total.toFixed(2))}. Revisá y confirmá de nuevo.`,
      };
    }

    const sale = await tx.sale.create({
      data: {
        userId: user.id,
        total,
        items: {
          create: lines.map((line) => ({
            productId: line.productId,
            quantity: line.quantity,
            unitPrice: line.unitPrice,
          })),
        },
      },
      select: { id: true, total: true },
    });

    revalidatePath(ROUTES.mySales);
    revalidatePath(ROUTES.adminSales);
    return { ok: true, data: { saleId: sale.id, total: sale.total.toFixed(2) } };
  });
}
