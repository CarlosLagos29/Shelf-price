import { paginate, parsePage, readParam, type SearchParamValue } from "@/common/pagination";
import { matchesSearch } from "@/common/text";
import { ProductsView } from "@/front/views/ProductsView";
import { requireRole } from "@/server/auth/guards";
import { getProductCatalog } from "@/server/products/queries";

type ProductsPageProps = {
  searchParams: Promise<{
    q?: SearchParamValue;
    status?: SearchParamValue;
    page?: SearchParamValue;
  }>;
};

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  await requireRole("OWNER");
  const params = await searchParams;
  const query = readParam(params.q).trim();
  const showArchived = readParam(params.status) === "archived";

  const { items } = await getProductCatalog();
  const archivedCount = items.filter((product) => product.archived).length;
  const visible = items.filter(
    (product) => product.archived === showArchived && matchesSearch(product.name, query),
  );

  return (
    <ProductsView
      products={paginate(visible, parsePage(params.page))}
      query={query}
      showArchived={showArchived}
      activeCount={items.length - archivedCount}
      archivedCount={archivedCount}
    />
  );
}
