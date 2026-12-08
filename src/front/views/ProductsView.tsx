"use client";

import { useMemo, useState, useTransition } from "react";
import { formatARS } from "@/common/money";
import { capitalizeFirst, matchesSearch } from "@/common/text";
import type { ProductListItem } from "@/common/types";
import { Alert } from "@/front/components/Alert";
import { Button } from "@/front/components/Button";
import { ConfirmDialog } from "@/front/components/ConfirmDialog";
import { Input } from "@/front/components/Input";
import { List, ListEmpty, ListItem } from "@/front/components/List";
import { Pagination } from "@/front/components/Pagination";
import { ProductFormDialog } from "@/front/components/ProductFormDialog";
import { archiveProduct, unarchiveProduct } from "@/server/products/actions";
import styles from "@/front/styles/views/ProductsView.module.scss";

type ProductsViewProps = {
  products: ProductListItem[];
};

const PAGE_SIZE = 20;

type Message = { variant: "success" | "error"; text: string };

export function ProductsView({ products }: ProductsViewProps) {
  const [query, setQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [requestedPage, setRequestedPage] = useState(1);
  const [editing, setEditing] = useState<ProductListItem | "new" | null>(null);
  const [archiving, setArchiving] = useState<ProductListItem | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const activeCount = products.filter((product) => !product.archived).length;
  const archivedCount = products.length - activeCount;

  const visibleProducts = useMemo(
    () =>
      products.filter(
        (product) => product.archived === showArchived && matchesSearch(product.name, query),
      ),
    [products, showArchived, query],
  );

  const totalPages = Math.max(1, Math.ceil(visibleProducts.length / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);
  const pageProducts = visibleProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function changeQuery(value: string) {
    setQuery(value);
    setRequestedPage(1);
  }

  function changeFilter(archived: boolean) {
    setShowArchived(archived);
    setRequestedPage(1);
  }

  function emptyMessage() {
    if (query.trim()) return `No hay productos que coincidan con "${query.trim()}".`;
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
          onChange={(event) => changeQuery(event.target.value)}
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

      {visibleProducts.length === 0 ? (
        <ListEmpty>{emptyMessage()}</ListEmpty>
      ) : (
        <List>
          {pageProducts.map((product) => (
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

      <Pagination
        page={page}
        pageSize={PAGE_SIZE}
        total={visibleProducts.length}
        onPageChange={(next) => {
          setRequestedPage(next);
          window.scrollTo({ top: 0 });
        }}
      />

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
