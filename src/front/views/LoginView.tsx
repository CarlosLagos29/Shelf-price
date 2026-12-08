"use client";

import { useActionState } from "react";
import { Alert } from "@/front/components/Alert";
import { Button } from "@/front/components/Button";
import { Field } from "@/front/components/Field";
import { Input } from "@/front/components/Input";
import { login } from "@/server/auth/actions";
import styles from "@/front/styles/views/LoginView.module.scss";

export function LoginView() {
  const [state, formAction, isPending] = useActionState(login, null);

  return (
    <main className={styles.page}>
      <form action={formAction} className={styles.card}>
        <div>
          <h1 className={styles.title}>Shelf-price</h1>
          <p className={styles.subtitle}>Ingresá con tu usuario</p>
        </div>

        <Field label="Usuario" htmlFor="username">
          <Input
            id="username"
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={120}
            required
          />
        </Field>

        <Field label="Contraseña" htmlFor="password">
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            maxLength={200}
            required
          />
        </Field>

        {state && !state.ok && <Alert>{state.error}</Alert>}

        <Button type="submit" variant="primary" fullWidth isLoading={isPending}>
          {isPending ? "Ingresando…" : "Ingresar"}
        </Button>
      </form>
    </main>
  );
}
