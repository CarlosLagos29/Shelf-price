import { ProductsView } from "@/front/views/ProductsView";
import { requireRole } from "@/server/auth/guards";
import { listProducts } from "@/server/products/queries";

export default async function ProductsPage() {
  await requireRole("OWNER");
  const products = await listProducts();
  return <ProductsView products={products} />;
}
