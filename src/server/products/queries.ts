import "server-only";
import { unstable_cache } from "next/cache";
import type { ProductCatalog } from "@/common/types";
import { prisma } from "@/server/db/prisma";

export const CATALOG_TAG = "catalog";

const nameCollator = new Intl.Collator("es", { sensitivity: "base", numeric: true });

function byName(a: { name: string }, b: { name: string }) {
  return nameCollator.compare(a.name, b.name);
}

async function readCatalogVersion() {
  const { _max } = await prisma.product.aggregate({ _max: { updatedAt: true } });
  return _max.updatedAt?.toISOString() ?? "empty";
}

export const getCatalogVersion = unstable_cache(readCatalogVersion, ["catalog-version"], {
  tags: [CATALOG_TAG],
});

export const getProductCatalog = unstable_cache(
  async (): Promise<ProductCatalog> => {
    const [version, products] = await Promise.all([
      readCatalogVersion(),
      prisma.product.findMany({
        select: { id: true, name: true, price: true, archivedAt: true },
      }),
    ]);

    return {
      version,
      items: products
        .map((product) => ({
          id: product.id,
          name: product.name,
          price: product.price.toFixed(2),
          archived: product.archivedAt !== null,
        }))
        .sort(byName),
    };
  },
  ["product-catalog"],
  { tags: [CATALOG_TAG] },
);
