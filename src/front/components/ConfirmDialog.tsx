"use client";

import type { ReactNode } from "react";
import { Button } from "@/front/components/Button";
import { Dialog } from "@/front/components/Dialog";
import styles from "@/front/styles/components/Dialog.module.scss";

type ConfirmDialogProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  children: ReactNode;
  confirmLabel?: string;
  variant?: "primary" | "danger";
  isPending?: boolean;
};

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  children,
  confirmLabel = "Confirmar",
  variant = "primary",
  isPending = false,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <div className={styles.body}>{children}</div>
      <div className={styles.actions}>
        <Button onClick={onClose} disabled={isPending}>
          Cancelar
        </Button>
        <Button variant={variant} onClick={onConfirm} isLoading={isPending}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}
