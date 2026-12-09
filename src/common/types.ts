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
