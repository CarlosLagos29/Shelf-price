"use client";

import { useState, useTransition } from "react";
import { formatARS } from "@/common/money";
import { PAGE_SIZE } from "@/common/pagination";
import { capitalizeFirst } from "@/common/text";
import type { Page, ProductListItem } from "@/common/types";
import { Alert } from "@/front/components/Alert";
import { Button } from "@/front/components/Button";
import { ConfirmDialog } from "@/front/components/ConfirmDialog";
import { Input } from "@/front/components/Input";
import { List, ListEmpty, ListItem } from "@/front/components/List";
import { Pagination } from "@/front/components/Pagination";
import { ProductFormDialog } from "@/front/components/ProductFormDialog";
import { useDebouncedSearch, useUrlParams } from "@/front/hooks/useUrlParams";
import { archiveProduct, unarchiveProduct } from "@/server/products/actions";
import styles from "@/front/styles/views/ProductsView.module.scss";

type ProductsViewProps = {
  products: Page<ProductListItem>;
  query: string;
  showArchived: boolean;
  activeCount: number;
  archivedCount: number;
};

type Message = { variant: "success" | "error"; text: string };

export function ProductsView({
  products,
  query: urlQuery,
  showArchived,
  activeCount,
  archivedCount,
}: ProductsViewProps) {
  const { setParams } = useUrlParams();
  const [query, setQuery] = useDebouncedSearch(urlQuery);
  const [editing, setEditing] = useState<ProductListItem | "new" | null>(null);
  const [archiving, setArchiving] = useState<ProductListItem | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function changeFilter(archived: boolean) {
    setParams({ status: archived ? "archived" : null, page: null });
  }

  function emptyMessage() {
    if (urlQuery) return `No hay productos que coincidan con "${urlQuery}".`;
    return showArchived ? "No hay productos archivados." : "Todavía no hay productos.";
  }

  function openForm(product: ProductListItem | "new") {
    setMessage(null);
    setEditing(product);
  }

  function setArchived(product: ProductListItem, archived: boolean) {
    setMessage(null);
    setPendingId(product.id);
    startTransition(async () => {
      const result = archived
        ? await archiveProduct(product.id)
        : await unarchiveProduct(product.id);
      const name = capitalizeFirst(product.name);
      setMessage(
        result.ok
          ? { variant: "success", text: `"${name}" ${archived ? "archivado" : "desarchivado"}.` }
          : { variant: "error", text: result.error },
      );
      setPendingId(null);
      setArchiving(null);
    });
  }

  return (
    <section className={styles.view}>
      <div className={styles.header}>
        <h1 className={styles.title}>Productos</h1>
        <Button variant="primary" onClick={() => openForm("new")}>
          Nuevo producto
        </Button>
      </div>

      <div className={styles.toolbar}>
        <Input
          type="search"
          placeholder="Buscar producto"
          aria-label="Buscar producto"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className={styles.filter} role="group" aria-label="Estado">
          <button
            type="button"
            className={styles.filterOption}
            aria-pressed={!showArchived}
            onClick={() => changeFilter(false)}
          >
            Activos ({activeCount})
          </button>
          <button
            type="button"
            className={styles.filterOption}
            aria-pressed={showArchived}
            onClick={() => changeFilter(true)}
          >
            Archivados ({archivedCount})
          </button>
        </div>
      </div>

      {message && <Alert variant={message.variant}>{message.text}</Alert>}

      {products.total === 0 ? (
        <ListEmpty>{emptyMessage()}</ListEmpty>
      ) : (
        <List>
          {products.items.map((product) => (
            <ListItem
              key={product.id}
              muted={product.archived}
              actions={
                product.archived ? (
                  <Button
                    onClick={() => setArchived(product, false)}
                    isLoading={isPending && pendingId === product.id}
                  >
                    Desarchivar
                  </Button>
                ) : (
                  <>
                    <Button variant="ghost" onClick={() => openForm(product)}>
                      Editar
                    </Button>
                    <Button onClick={() => setArchiving(product)}>Archivar</Button>
                  </>
                )
              }
            >
              <p className={styles.name}>{capitalizeFirst(product.name)}</p>
              <p className={styles.price}>{formatARS(product.price)}</p>
            </ListItem>
          ))}
        </List>
      )}

      <Pagination page={products.page} pageSize={PAGE_SIZE} total={products.total} />

      {editing && (
        <ProductFormDialog
          product={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
          onSaved={(text) => {
            setEditing(null);
            setMessage({ variant: "success", text });
          }}
        />
      )}

      <ConfirmDialog
        open={archiving !== null}
        onClose={() => setArchiving(null)}
        onConfirm={() => archiving && setArchived(archiving, true)}
        title={`¿Archivar "${archiving ? capitalizeFirst(archiving.name) : ""}"?`}
        confirmLabel="Archivar"
        variant="danger"
        isPending={isPending}
      >
        Deja de aparecer en la búsqueda de precios y no se puede vender. Las ventas anteriores no
        cambian, y lo podés desarchivar cuando quieras.
      </ConfirmDialog>
    </section>
  );
}
