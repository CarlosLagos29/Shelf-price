"use client";

import { Button, ButtonLink } from "@/front/components/Button";
import { useUrlParams } from "@/front/hooks/useUrlParams";
import styles from "@/front/styles/components/Pagination.module.scss";

type PaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange?: (page: number) => void;
};

export function Pagination({ page, pageSize, total, onPageChange }: PaginationProps) {
  const { hrefWith } = useUrlParams();
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (totalPages === 1) return null;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  function control(target: number, disabled: boolean, label: string) {
    if (onPageChange) {
      return (
        <Button onClick={() => onPageChange(target)} disabled={disabled}>
          {label}
        </Button>
      );
    }
    return (
      <ButtonLink href={hrefWith({ page: target > 1 ? String(target) : null })} disabled={disabled}>
        {label}
      </ButtonLink>
    );
  }

  return (
    <nav className={styles.pagination} aria-label="Paginación">
      {control(page - 1, page === 1, "Anterior")}
      <p className={styles.status}>
        {from}–{to} de {total}
        <span className={styles.pages}>
          Página {page} de {totalPages}
        </span>
      </p>
      {control(page + 1, page === totalPages, "Siguiente")}
    </nav>
  );
}
