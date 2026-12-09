"use client";

import { useMemo, useState } from "react";
import { formatARS } from "@/common/money";
import { capitalizeFirst, matchesSearch } from "@/common/text";
import type { Catalog } from "@/common/types";
import { Alert } from "@/front/components/Alert";
import { Button } from "@/front/components/Button";
import { Input } from "@/front/components/Input";
import { List, ListEmpty, ListItem } from "@/front/components/List";
import { Pagination } from "@/front/components/Pagination";
import { QuantityStepper } from "@/front/components/QuantityStepper";
import { useCatalogAutoRefresh } from "@/front/hooks/useCatalogAutoRefresh";
import styles from "@/front/styles/views/PricesView.module.scss";

const PAGE_SIZE = 20;
const UPDATED_MESSAGE_MS = 4000;

type PricesViewProps = {
  catalog: Catalog;
};

export function PricesView({ catalog }: PricesViewProps) {
  const [query, setQuery] = useState("");
  const [requestedPage, setRequestedPage] = useState(1);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [showUpdated, setShowUpdated] = useState(false);

  useCatalogAutoRefresh(catalog.version, () => {
    setShowUpdated(true);
    setTimeout(() => setShowUpdated(false), UPDATED_MESSAGE_MS);
  });

  const visibleItems = useMemo(
    () => catalog.items.filter((item) => matchesSearch(item.name, query)),
    [catalog.items, query],
  );

  const totalPages = Math.max(1, Math.ceil(visibleItems.length / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);
  const pageItems = visibleItems.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function setQuantity(productId: string, quantity: number) {
    setQuantities((current) => {
      const next = { ...current };
      if (quantity > 0) next[productId] = quantity;
      else delete next[productId];
      return next;
    });
  }

  function emptyMessage() {
    if (query.trim()) return `No hay productos que coincidan con "${query.trim()}".`;
    return "Todavía no hay productos cargados.";
  }

  return (
    <section className={styles.view}>
      <h1 className={styles.title}>Precios</h1>

      <Input
        type="search"
        placeholder="Buscar producto"
        aria-label="Buscar producto"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setRequestedPage(1);
        }}
      />

      {showUpdated && <Alert variant="success">Precios actualizados.</Alert>}

      {visibleItems.length === 0 ? (
        <ListEmpty>{emptyMessage()}</ListEmpty>
      ) : (
        <List>
          {pageItems.map((item) => {
            const name = capitalizeFirst(item.name);
            const quantity = quantities[item.id] ?? 0;
            return (
              <ListItem
                key={item.id}
                actions={
                  quantity === 0 ? (
                    <Button variant="primary" onClick={() => setQuantity(item.id, 1)}>
                      Sumar
                    </Button>
                  ) : (
                    <QuantityStepper
                      quantity={quantity}
                      label={name}
                      onChange={(next) => setQuantity(item.id, next)}
                    />
                  )
                }
              >
                <p className={styles.name}>{name}</p>
                <p className={styles.price}>{formatARS(item.price)}</p>
              </ListItem>
            );
          })}
        </List>
      )}

      <Pagination
        page={page}
        pageSize={PAGE_SIZE}
        total={visibleItems.length}
        onPageChange={(next) => {
          setRequestedPage(next);
          window.scrollTo({ top: 0 });
        }}
      />
    </section>
  );
}
