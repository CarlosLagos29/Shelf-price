import Link, { type LinkProps } from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "@/front/styles/components/Button.module.scss";

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  isLoading?: boolean;
  fullWidth?: boolean;
};

function buttonClasses(variant: ButtonVariant, fullWidth: boolean, className = "") {
  return `${styles.button} ${styles[variant]} ${fullWidth ? styles.fullWidth : ""} ${className}`;
}

export function Button({
  variant = "secondary",
  isLoading = false,
  fullWidth = false,
  type = "button",
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses(variant, fullWidth, className)}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...props}
    >
      {children}
    </button>
  );
}

type ButtonLinkProps = {
  href: LinkProps["href"];
  variant?: ButtonVariant;
  fullWidth?: boolean;
  disabled?: boolean;
  scroll?: boolean;
  className?: string;
  children: ReactNode;
};

export function ButtonLink({
  href,
  variant = "secondary",
  fullWidth = false,
  disabled = false,
  scroll,
  className,
  children,
}: ButtonLinkProps) {
  const classes = buttonClasses(variant, fullWidth, className);
  if (disabled) {
    return (
      <span className={classes} aria-disabled="true">
        {children}
      </span>
    );
  }
  return (
    <Link href={href} scroll={scroll} className={classes}>
      {children}
    </Link>
  );
}
