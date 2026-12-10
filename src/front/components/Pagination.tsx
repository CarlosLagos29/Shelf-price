"use client";

import { ButtonLink } from "@/front/components/Button";
import { useUrlParams } from "@/front/hooks/useUrlParams";
import styles from "@/front/styles/components/Pagination.module.scss";

type PaginationProps = {
  page: number;
  pageSize: number;
  total: number;
};

export function Pagination({ page, pageSize, total }: PaginationProps) {
  const { hrefWith } = useUrlParams();
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (totalPages === 1) return null;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const pageHref = (target: number) => hrefWith({ page: target > 1 ? String(target) : null });

  return (
    <nav className={styles.pagination} aria-label="Paginación">
      <ButtonLink href={pageHref(page - 1)} disabled={page === 1}>
        Anterior
      </ButtonLink>
      <p className={styles.status}>
        {from}–{to} de {total}
        <span className={styles.pages}>
          Página {page} de {totalPages}
        </span>
      </p>
      <ButtonLink href={pageHref(page + 1)} disabled={page === totalPages}>
        Siguiente
      </ButtonLink>
    </nav>
  );
}
