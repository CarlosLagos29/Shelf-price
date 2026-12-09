"use client";

import { centsToAmount, formatARS, toCents } from "@/common/money";
import { capitalizeFirst } from "@/common/text";
import type { CatalogItem } from "@/common/types";
import { Alert } from "@/front/components/Alert";
import { Button } from "@/front/components/Button";
import { Dialog } from "@/front/components/Dialog";
import { QuantityStepper } from "@/front/components/QuantityStepper";
import styles from "@/front/styles/components/SaleSummaryDialog.module.scss";

export type SaleLine = {
  item: CatalogItem;
  quantity: number;
};

type SaleSummaryDialogProps = {
  lines: SaleLine[];
  totalCents: number;
  error: string | null;
  isPending: boolean;
  onQuantityChange: (productId: string, quantity: number) => void;
  onConfirm: () => void;
  onClose: () => void;
};

export function SaleSummaryDialog({
  lines,
  totalCents,
  error,
  isPending,
  onQuantityChange,
  onConfirm,
  onClose,
}: SaleSummaryDialogProps) {
  return (
    <Dialog open onClose={onClose} title="Venta">
      {lines.length === 0 ? (
        <p className={styles.empty}>La venta no tiene productos.</p>
      ) : (
        <ul className={styles.lines}>
          {lines.map(({ item, quantity }) => {
            const name = capitalizeFirst(item.name);
            return (
              <li key={item.id} className={styles.line}>
                <div className={styles.info}>
                  <p className={styles.name}>{name}</p>
                  <p className={styles.detail}>
                    {formatARS(item.price)} c/u ·{" "}
                    {formatARS(centsToAmount(toCents(item.price) * quantity))}
                  </p>
                </div>
                <div className={styles.controls}>
                  <QuantityStepper
                    quantity={quantity}
                    label={name}
                    onChange={(next) => onQuantityChange(item.id, next)}
                  />
                  <button
                    type="button"
                    className={styles.remove}
                    onClick={() => onQuantityChange(item.id, 0)}
                    aria-label={`Quitar ${name} de la venta`}
                    title="Quitar de la venta"
                  >
                    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                      <path
                        d="M9 3h6m-9 3h12m-1 0-.7 12.1A2 2 0 0 1 14.3 20H9.7a2 2 0 0 1-2-1.9L7 6m3 4v6m4-6v6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className={styles.total}>
        <span>Total</span>
        <span>{formatARS(centsToAmount(totalCents))}</span>
      </p>

      {error && <Alert>{error}</Alert>}

      <div className={styles.actions}>
        <Button onClick={onClose} disabled={isPending}>
          Seguir sumando
        </Button>
        <Button
          variant="primary"
          onClick={onConfirm}
          isLoading={isPending}
          disabled={lines.length === 0}
        >
          {isPending ? "Confirmando…" : "Confirmar venta"}
        </Button>
      </div>
    </Dialog>
  );
}
