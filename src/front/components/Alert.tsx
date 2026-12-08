import type { ReactNode } from "react";
import styles from "@/front/styles/components/Alert.module.scss";

type AlertProps = {
  variant?: "error" | "success";
  children: ReactNode;
};

export function Alert({ variant = "error", children }: AlertProps) {
  return (
    <p
      className={`${styles.alert} ${styles[variant]}`}
      role={variant === "error" ? "alert" : "status"}
    >
      {children}
    </p>
  );
}
