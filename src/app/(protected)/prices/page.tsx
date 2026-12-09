import { PricesView } from "@/front/views/PricesView";
import { requireRole } from "@/server/auth/guards";
import { getCatalog } from "@/server/products/queries";

export default async function PricesPage() {
  await requireRole("OWNER", "EMPLOYEE");
  const catalog = await getCatalog();
  return <PricesView catalog={catalog} />;
}
