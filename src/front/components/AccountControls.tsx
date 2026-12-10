"use client";

import { useEffect } from "react";
import { clearStoredCarts } from "@/front/hooks/useStoredCart";
import { logout } from "@/server/auth/actions";
import styles from "@/front/styles/components/AppShell.module.scss";

type AccountControlsProps = {
  userId: string;
  username: string;
};

export function AccountControls({ userId, username }: AccountControlsProps) {
  useEffect(() => clearStoredCarts(userId), [userId]);

  return (
    <div className={styles.account}>
      <span className={styles.username}>{username}</span>
      <form action={logout} onSubmit={() => clearStoredCarts()}>
        <button className={styles.logout} type="submit">
          Salir
        </button>
      </form>
    </div>
  );
}
