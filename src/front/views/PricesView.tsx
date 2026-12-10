"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { centsToAmount, formatARS, toCents } from "@/common/money";
import { PAGE_SIZE } from "@/common/pagination";
import { capitalizeFirst } from "@/common/text";
import type { CatalogItem, Page } from "@/common/types";
import { Alert } from "@/front/components/Alert";
import { Button } from "@/front/components/Button";
import { Input } from "@/front/components/Input";
import { List, ListEmpty, ListItem } from "@/front/components/List";
import { Pagination } from "@/front/components/Pagination";
import { QuantityStepper } from "@/front/components/QuantityStepper";
import { SaleSummaryDialog, type SaleLine } from "@/front/components/SaleSummaryDialog";
import { useCatalogAutoRefresh } from "@/front/hooks/useCatalogAutoRefresh";
import { useStoredCart, type StoredCartItem } from "@/front/hooks/useStoredCart";
import { useDebouncedSearch } from "@/front/hooks/useUrlParams";
import { getCartItems } from "@/server/products/actions";
import { createSale } from "@/server/sales/actions";
import styles from "@/front/styles/views/PricesView.module.scss";

const NOTICE_MS = 4000;

type Notice = { variant: "success" | "error"; text: string };

type PricesViewProps = {
  products: Page<CatalogItem>;
  query: string;
  version: string;
  userId: string;
  canSell: boolean;
};

function removedText(count: number) {
  return count === 1
    ? "Un producto de la venta ya no está disponible y se quitó."
    : `${count} productos de la venta ya no están disponibles y se quitaron.`;
}

export function PricesView({
  products,
  query: urlQuery,
  version,
  userId,
  canSell,
}: PricesViewProps) {
  const [query, setQuery] = useDebouncedSearch(urlQuery);
  const [lines, setLines] = useState<SaleLine[]>([]);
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

  const storedItems = useMemo(
    () => lines.map((line) => ({ id: line.item.id, quantity: line.quantity })),
    [lines],
  );

  useStoredCart(userId, storedItems, async (stored: StoredCartItem[]) => {
    const fresh = new Map((await getCartItems(stored.map((s) => s.id))).map((i) => [i.id, i]));
    const restored = stored.flatMap(({ id, quantity }) => {
      const item = fresh.get(id);
      return item ? [{ item, quantity }] : [];
    });
    setLines((current) => [
      ...restored.filter((line) => !current.some((c) => c.item.id === line.item.id)),
      ...current,
    ]);
    const removed = stored.length - restored.length;
    if (removed > 0) showNotice({ variant: "error", text: removedText(removed) }, false);
  });

  async function refreshLines() {
    const ids = lines.map((line) => line.item.id);
    if (ids.length === 0) return 0;
    const fresh = new Map((await getCartItems(ids)).map((item) => [item.id, item]));
    setLines((current) =>
      current.flatMap((line) => {
        if (!ids.includes(line.item.id)) return [line];
        const item = fresh.get(line.item.id);
        return item ? [{ ...line, item }] : [];
      }),
    );
    return ids.filter((id) => !fresh.has(id)).length;
  }

  useCatalogAutoRefresh(version, async () => {
    const removed = await refreshLines().catch(() => 0);
    showNotice(
      removed > 0
        ? { variant: "error", text: `Precios actualizados. ${removedText(removed)}` }
        : { variant: "success", text: "Precios actualizados." },
      removed === 0,
    );
  });

  const quantities = new Map(lines.map((line) => [line.item.id, line.quantity]));
  const saleUnits = lines.reduce((sum, line) => sum + line.quantity, 0);
  const saleTotalCents = lines.reduce(
    (sum, line) => sum + toCents(line.item.price) * line.quantity,
    0,
  );

  function setQuantity(item: CatalogItem, quantity: number) {
    setLines((current) => {
      if (quantity <= 0) return current.filter((line) => line.item.id !== item.id);
      if (!current.some((line) => line.item.id === item.id)) {
        return [...current, { item, quantity }];
      }
      return current.map((line) => (line.item.id === item.id ? { ...line, quantity } : line));
    });
  }

  function confirmSale() {
    setSaleError(null);
    startConfirming(async () => {
      const result = await createSale({
        items: lines.map(({ item, quantity }) => ({ productId: item.id, quantity })),
        expectedTotal: centsToAmount(saleTotalCents),
      });
      if (result.ok) {
        setLines([]);
        setIsSummaryOpen(false);
        showNotice(
          { variant: "success", text: `Venta registrada por ${formatARS(result.data.total)}.` },
          false,
        );
        return;
      }
      setSaleError(result.error);
      await refreshLines().catch(() => 0);
      router.refresh();
    });
  }

  function emptyMessage() {
    if (urlQuery) return `No hay productos que coincidan con "${urlQuery}".`;
    return "Todavía no hay productos cargados.";
  }

  return (
    <section className={lines.length > 0 ? `${styles.view} ${styles.withBar}` : styles.view}>
      <h1 className={styles.title}>Precios</h1>

      <Input
        type="search"
        placeholder="Buscar producto"
        aria-label="Buscar producto"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />

      {notice && <Alert variant={notice.variant}>{notice.text}</Alert>}

      {products.total === 0 ? (
        <ListEmpty>{emptyMessage()}</ListEmpty>
      ) : (
        <List>
          {products.items.map((item) => {
            const name = capitalizeFirst(item.name);
            const quantity = quantities.get(item.id) ?? 0;
            return (
              <ListItem
                key={item.id}
                actions={
                  !canSell ? null : quantity === 0 ? (
                    <Button variant="primary" onClick={() => setQuantity(item, 1)}>
                      Sumar
                    </Button>
                  ) : (
                    <QuantityStepper
                      quantity={quantity}
                      label={name}
                      onChange={(next) => setQuantity(item, next)}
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

      <Pagination page={products.page} pageSize={PAGE_SIZE} total={products.total} />

      {lines.length > 0 && (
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
          lines={lines}
          totalCents={saleTotalCents}
          error={saleError}
          isPending={isConfirming}
          onQuantityChange={(productId, quantity) => {
            const line = lines.find((l) => l.item.id === productId);
            if (line) setQuantity(line.item, quantity);
          }}
          onConfirm={confirmSale}
          onClose={() => setIsSummaryOpen(false)}
        />
      )}
    </section>
  );
}
