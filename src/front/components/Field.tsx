import type { ReactNode } from "react";
import styles from "@/front/styles/components/Field.module.scss";

type FieldProps = {
  label: string;
  htmlFor: string;
  errors?: string[];
  hint?: string;
  children: ReactNode;
};

export function fieldDescriptionId(htmlFor: string) {
  return `${htmlFor}-description`;
}

export function Field({ label, htmlFor, errors, hint, children }: FieldProps) {
  const error = errors?.[0];
  const description = error ?? hint;

  return (
    <div className={styles.field}>
      <label htmlFor={htmlFor} className={styles.label}>
        {label}
      </label>
      {children}
      {description && (
        <p id={fieldDescriptionId(htmlFor)} className={error ? styles.error : styles.hint}>
          {description}
        </p>
      )}
    </div>
  );
}
