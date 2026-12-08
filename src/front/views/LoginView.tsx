"use client";

import { useActionState } from "react";
import { login } from "@/server/auth/actions";
import styles from "@/front/styles/views/LoginView.module.scss";

export function LoginView() {
  const [state, formAction, isPending] = useActionState(login, null);

  return (
    <main className={styles.page}>
      <form action={formAction} className={styles.card}>
        <h1 className={styles.title}>Shelf-price</h1>
        <p className={styles.subtitle}>Ingresá con tu usuario</p>

        <label className={styles.field}>
          <span className={styles.label}>Usuario</span>
          <input
            className={styles.input}
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={120}
            required
          />
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Contraseña</span>
          <input
            className={styles.input}
            name="password"
            type="password"
            autoComplete="current-password"
            maxLength={200}
            required
          />
        </label>

        {state && !state.ok && (
          <p className={styles.error} role="alert">
            {state.error}
          </p>
        )}

        <button className={styles.submit} type="submit" disabled={isPending}>
          {isPending ? "Ingresando…" : "Ingresar"}
        </button>
      </form>
    </main>
  );
}
