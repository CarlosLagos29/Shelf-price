import { paginate, parsePage, readParam, type SearchParamValue } from "@/common/pagination";
import { matchesSearch } from "@/common/text";
import { PricesView } from "@/front/views/PricesView";
import { requireRole } from "@/server/auth/guards";
import { getProductCatalog } from "@/server/products/queries";

type PricesPageProps = {
  searchParams: Promise<{ q?: SearchParamValue; page?: SearchParamValue }>;
};

export default async function PricesPage({ searchParams }: PricesPageProps) {
  const user = await requireRole("OWNER", "EMPLOYEE");
  const params = await searchParams;
  const query = readParam(params.q).trim();

  const { version, items } = await getProductCatalog();
  const visible = items
    .filter((product) => !product.archived && matchesSearch(product.name, query))
    .map(({ id, name, price }) => ({ id, name, price }));

  return (
    <PricesView
      products={paginate(visible, parsePage(params.page))}
      query={query}
      version={version}
      userId={user.id}
      canSell={user.role === "EMPLOYEE"}
    />
  );
}
