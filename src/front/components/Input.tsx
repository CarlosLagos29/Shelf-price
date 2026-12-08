import type { InputHTMLAttributes } from "react";
import styles from "@/front/styles/components/Input.module.scss";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={[styles.input, className].filter(Boolean).join(" ")} {...props} />;
}
