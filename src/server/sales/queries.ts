import "server-only";
import { dayRangeUtc } from "@/common/dates";
import { pageWindow } from "@/common/pagination";
import type { Page, SaleListItem, SalesDaySummary } from "@/common/types";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";

export async function listUserSalesForDay(
  userId: string,
  day: string,
  requestedPage: number,
): Promise<{ sales: Page<SaleListItem>; summary: SalesDaySummary }> {
  const { start, end } = dayRangeUtc(day);
  const where = { userId, createdAt: { gte: start, lt: end } };

  const groups = await prisma.sale.groupBy({
    by: ["status"],
    where,
    _count: true,
    _sum: { total: true },
  });
  const active = groups.find((group) => group.status === "ACTIVE");
  const voidedCount = groups.find((group) => group.status === "VOIDED")?._count ?? 0;
  const count = active?._count ?? 0;
  const total = count + voidedCount;

  const { page, skip, take } = pageWindow(total, requestedPage);
  const sales =
    total === 0
      ? []
      : await prisma.sale.findMany({
          where,
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          skip,
          take,
          select: {
            id: true,
            createdAt: true,
            total: true,
            status: true,
            items: { select: { quantity: true, product: { select: { name: true } } } },
          },
        });

  return {
    sales: {
      page,
      total,
      items: sales.map((sale) => ({
        id: sale.id,
        createdAt: sale.createdAt.toISOString(),
        total: sale.total.toFixed(2),
        voided: sale.status === "VOIDED",
        items: sale.items.map((item) => ({ name: item.product.name, quantity: item.quantity })),
      })),
    },
    summary: {
      total: (active?._sum.total ?? new Prisma.Decimal(0)).toFixed(2),
      count,
      voidedCount,
    },
  };
}
