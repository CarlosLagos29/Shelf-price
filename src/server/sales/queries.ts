import "server-only";
import { dayRangeUtc } from "@/common/dates";
import type { SaleListItem } from "@/common/types";
import { prisma } from "@/server/db/prisma";

export async function listUserSalesForDay(userId: string, day: string): Promise<SaleListItem[]> {
  const { start, end } = dayRangeUtc(day);
  const sales = await prisma.sale.findMany({
    where: { userId, createdAt: { gte: start, lt: end } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      createdAt: true,
      total: true,
      status: true,
      items: { select: { quantity: true, product: { select: { name: true } } } },
    },
  });

  return sales.map((sale) => ({
    id: sale.id,
    createdAt: sale.createdAt.toISOString(),
    total: sale.total.toFixed(2),
    voided: sale.status === "VOIDED",
    items: sale.items.map((item) => ({ name: item.product.name, quantity: item.quantity })),
  }));
}
