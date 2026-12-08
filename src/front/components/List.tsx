import type { ReactNode } from "react";
import styles from "@/front/styles/components/List.module.scss";

export function List({ children }: { children: ReactNode }) {
  return <ul className={styles.list}>{children}</ul>;
}

type ListItemProps = {
  children: ReactNode;
  actions?: ReactNode;
  muted?: boolean;
};

export function ListItem({ children, actions, muted = false }: ListItemProps) {
  return (
    <li className={muted ? `${styles.item} ${styles.muted}` : styles.item}>
      <div className={styles.main}>{children}</div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </li>
  );
}

export function ListEmpty({ children }: { children: ReactNode }) {
  return <p className={styles.empty}>{children}</p>;
}
