"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { addDays, formatLongDay, formatTime } from "@/common/dates";
import { centsToAmount, formatARS, toCents } from "@/common/money";
import { ROUTES } from "@/common/routes";
import { capitalizeFirst } from "@/common/text";
import type { SaleListItem } from "@/common/types";
import { Button } from "@/front/components/Button";
import { Input } from "@/front/components/Input";
import { List, ListEmpty, ListItem } from "@/front/components/List";
import { Pagination } from "@/front/components/Pagination";
import styles from "@/front/styles/views/MySalesView.module.scss";

const PAGE_SIZE = 20;

type MySalesViewProps = {
  day: string;
  today: string;
  sales: SaleListItem[];
};

export function MySalesView({ day, today, sales }: MySalesViewProps) {
  const router = useRouter();
  const [requestedPage, setRequestedPage] = useState(1);

  const activeSales = sales.filter((sale) => !sale.voided);
  const totalCents = activeSales.reduce((sum, sale) => sum + toCents(sale.total), 0);

  const totalPages = Math.max(1, Math.ceil(sales.length / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);
  const pageSales = sales.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function goToDay(next: string) {
    setRequestedPage(1);
    router.push(next === today ? ROUTES.mySales : `${ROUTES.mySales}?date=${next}`);
  }

  return (
    <section className={styles.view}>
      <h1 className={styles.title}>Mis ventas</h1>

      <div className={styles.dayPicker}>
        <Button onClick={() => goToDay(addDays(day, -1))} aria-label="Día anterior">
          ‹
        </Button>
        <Input
          type="date"
          aria-label="Día"
          value={day}
          max={today}
          onChange={(event) => event.target.value && goToDay(event.target.value)}
        />
        <Button
          onClick={() => goToDay(addDays(day, 1))}
          disabled={day >= today}
          aria-label="Día siguiente"
        >
          ›
        </Button>
      </div>

      <div className={styles.summary}>
        <p className={styles.dayLabel}>
          {day === today ? "Hoy, " : ""}
          {formatLongDay(day)}
        </p>
        <p className={styles.totals}>
          <strong>{formatARS(centsToAmount(totalCents))}</strong>
          <span>
            {activeSales.length} {activeSales.length === 1 ? "venta" : "ventas"}
            {sales.length > activeSales.length &&
              ` · ${sales.length - activeSales.length} anulada${sales.length - activeSales.length === 1 ? "" : "s"}`}
          </span>
        </p>
      </div>

      {sales.length === 0 ? (
        <ListEmpty>No hay ventas este día.</ListEmpty>
      ) : (
        <List>
          {pageSales.map((sale) => (
            <ListItem key={sale.id} muted={sale.voided}>
              <p className={styles.saleHeader}>
                <span className={styles.time}>{formatTime(sale.createdAt)}</span>
                <span className={sale.voided ? styles.voidedTotal : styles.total}>
                  {formatARS(sale.total)}
                </span>
                {sale.voided && <span className={styles.badge}>Anulada</span>}
              </p>
              <p className={styles.items}>
                {sale.items
                  .map((item) => `${capitalizeFirst(item.name)} ×${item.quantity}`)
                  .join(", ")}
              </p>
            </ListItem>
          ))}
        </List>
      )}

      <Pagination
        page={page}
        pageSize={PAGE_SIZE}
        total={sales.length}
        onPageChange={(next) => {
          setRequestedPage(next);
          window.scrollTo({ top: 0 });
        }}
      />
    </section>
  );
}
