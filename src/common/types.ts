export type FieldErrors = Partial<Record<string, string[]>>;

export type ActionResult<T = void> =
  { ok: true; data: T } | { ok: false; error: string; fieldErrors?: FieldErrors };

export type ProductListItem = {
  id: string;
  name: string;
  price: string;
  archived: boolean;
};

export type CatalogItem = {
  id: string;
  name: string;
  price: string;
};

export type Catalog = {
  version: string;
  items: CatalogItem[];
};

export type ProductCatalog = {
  version: string;
  items: ProductListItem[];
};

export type Page<T> = {
  items: T[];
  page: number;
  total: number;
};

export type CreateSaleResult =
  | ActionResult<{ saleId: string; total: string }>
  | { ok: false; code: "PRICES_CHANGED"; error: string }
  | { ok: false; code: "UNAVAILABLE"; error: string; unavailableIds: string[] };

export type SaleListItem = {
  id: string;
  createdAt: string;
  total: string;
  voided: boolean;
  items: { name: string; quantity: number }[];
};

export type SalesDaySummary = {
  total: string;
  count: number;
  voidedCount: number;
};
