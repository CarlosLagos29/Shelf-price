import "server-only";
import type { ProductListItem } from "@/common/types";
import { prisma } from "@/server/db/prisma";

const nameCollator = new Intl.Collator("es", { sensitivity: "base", numeric: true });

export async function listProducts(): Promise<ProductListItem[]> {
  const products = await prisma.product.findMany({
    select: { id: true, name: true, price: true, archivedAt: true },
  });

  return products
    .map((product) => ({
      id: product.id,
      name: product.name,
      price: product.price.toFixed(2),
      archived: product.archivedAt !== null,
    }))
    .sort((a, b) => nameCollator.compare(a.name, b.name));
}
