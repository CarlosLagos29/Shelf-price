import { PricesView } from "@/front/views/PricesView";
import { requireRole } from "@/server/auth/guards";
import { getProductCatalog } from "@/server/products/queries";

export default async function PricesPage() {
  await requireRole("OWNER", "EMPLOYEE");
  const { version, items } = await getProductCatalog();
  const catalog = {
    version,
    items: items
      .filter((product) => !product.archived)
      .map(({ id, name, price }) => ({ id, name, price })),
  };
  return <PricesView catalog={catalog} />;
}
