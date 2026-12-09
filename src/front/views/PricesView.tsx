"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { centsToAmount, formatARS, toCents } from "@/common/money";
import { capitalizeFirst, matchesSearch } from "@/common/text";
import type { Catalog } from "@/common/types";
import { Alert } from "@/front/components/Alert";
import { Button } from "@/front/components/Button";
import { Input } from "@/front/components/Input";
import { List, ListEmpty, ListItem } from "@/front/components/List";
import { Pagination } from "@/front/components/Pagination";
import { QuantityStepper } from "@/front/components/QuantityStepper";
import { SaleSummaryDialog, type SaleLine } from "@/front/components/SaleSummaryDialog";
import { useCatalogAutoRefresh } from "@/front/hooks/useCatalogAutoRefresh";
import { createSale } from "@/server/sales/actions";
import styles from "@/front/styles/views/PricesView.module.scss";

const PAGE_SIZE = 20;
const NOTICE_MS = 4000;

type Notice = { variant: "success" | "error"; text: string };

type PricesViewProps = {
  catalog: Catalog;
};

export function PricesView({ catalog }: PricesViewProps) {
  const [query, setQuery] = useState("");
  const [requestedPage, setRequestedPage] = useState(1);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [saleError, setSaleError] = useState<string | null>(null);
  const [isConfirming, startConfirming] = useTransition();
  const router = useRouter();

  function showNotice(next: Notice, autoHide = true) {
    setNotice(next);
    if (autoHide)
      setTimeout(() => setNotice((current) => (current === next ? null : current)), NOTICE_MS);
  }

  useCatalogAutoRefresh(catalog.version, () =>
    showNotice({ variant: "success", text: "Precios actualizados." }),
  );

  const saleLines = useMemo<SaleLine[]>(
    () =>
      catalog.items
        .filter((item) => quantities[item.id])
        .map((item) => ({ item, quantity: quantities[item.id] })),
    [catalog.items, quantities],
  );
  const saleUnits = saleLines.reduce((sum, line) => sum + line.quantity, 0);
  const saleTotalCents = saleLines.reduce(
    (sum, line) => sum + toCents(line.item.price) * line.quantity,
    0,
  );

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

  function confirmSale() {
    setSaleError(null);
    startConfirming(async () => {
      const result = await createSale({
        items: saleLines.map(({ item, quantity }) => ({ productId: item.id, quantity })),
        expectedTotal: centsToAmount(saleTotalCents),
      });
      if (result.ok) {
        setQuantities({});
        setIsSummaryOpen(false);
        showNotice(
          { variant: "success", text: `Venta registrada por ${formatARS(result.data.total)}.` },
          false,
        );
        return;
      }
      if ("code" in result && result.code === "UNAVAILABLE") {
        setQuantities((current) => {
          const next = { ...current };
          for (const productId of result.unavailableIds) delete next[productId];
          return next;
        });
      }
      setSaleError(result.error);
      router.refresh();
    });
  }

  function emptyMessage() {
    if (query.trim()) return `No hay productos que coincidan con "${query.trim()}".`;
    return "Todavía no hay productos cargados.";
  }

  return (
    <section className={saleLines.length > 0 ? `${styles.view} ${styles.withBar}` : styles.view}>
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

      {notice && <Alert variant={notice.variant}>{notice.text}</Alert>}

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

      {saleLines.length > 0 && (
        <div className={styles.saleBar}>
          <p className={styles.saleBarSummary}>
            <span>
              {saleUnits} {saleUnits === 1 ? "producto" : "productos"}
            </span>
            <strong>{formatARS(centsToAmount(saleTotalCents))}</strong>
          </p>
          <Button
            variant="primary"
            onClick={() => {
              setSaleError(null);
              setNotice(null);
              setIsSummaryOpen(true);
            }}
          >
            Ver venta
          </Button>
        </div>
      )}

      {isSummaryOpen && (
        <SaleSummaryDialog
          lines={saleLines}
          totalCents={saleTotalCents}
          error={saleError}
          isPending={isConfirming}
          onQuantityChange={setQuantity}
          onConfirm={confirmSale}
          onClose={() => setIsSummaryOpen(false)}
        />
      )}
    </section>
  );
}
