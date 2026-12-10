"use client";

import { useRouter } from "next/navigation";
import { addDays, formatLongDay, formatTime } from "@/common/dates";
import { formatARS } from "@/common/money";
import { PAGE_SIZE } from "@/common/pagination";
import { ROUTES } from "@/common/routes";
import { capitalizeFirst } from "@/common/text";
import type { Page, SaleListItem, SalesDaySummary } from "@/common/types";
import { Button } from "@/front/components/Button";
import { Input } from "@/front/components/Input";
import { List, ListEmpty, ListItem } from "@/front/components/List";
import { Pagination } from "@/front/components/Pagination";
import styles from "@/front/styles/views/MySalesView.module.scss";

type MySalesViewProps = {
  day: string;
  today: string;
  sales: Page<SaleListItem>;
  summary: SalesDaySummary;
};

export function MySalesView({ day, today, sales, summary }: MySalesViewProps) {
  const router = useRouter();

  function goToDay(next: string) {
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
          <strong>{formatARS(summary.total)}</strong>
          <span>
            {summary.count} {summary.count === 1 ? "venta" : "ventas"}
            {summary.voidedCount > 0 &&
              ` · ${summary.voidedCount} anulada${summary.voidedCount === 1 ? "" : "s"}`}
          </span>
        </p>
      </div>

      {sales.total === 0 ? (
        <ListEmpty>No hay ventas este día.</ListEmpty>
      ) : (
        <List>
          {sales.items.map((sale) => (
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

      <Pagination page={sales.page} pageSize={PAGE_SIZE} total={sales.total} />
    </section>
  );
}
