import { Button } from "@/front/components/Button";
import styles from "@/front/styles/components/Pagination.module.scss";

type PaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
};

export function Pagination({ page, pageSize, total, onPageChange }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (totalPages === 1) return null;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <nav className={styles.pagination} aria-label="Paginación">
      <Button onClick={() => onPageChange(page - 1)} disabled={page === 1}>
        Anterior
      </Button>
      <p className={styles.status}>
        {from}–{to} de {total}
        <span className={styles.pages}>
          Página {page} de {totalPages}
        </span>
      </p>
      <Button onClick={() => onPageChange(page + 1)} disabled={page === totalPages}>
        Siguiente
      </Button>
    </nav>
  );
}
