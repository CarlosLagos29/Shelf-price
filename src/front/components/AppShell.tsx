import type { Role } from "@/generated/prisma/enums";
import { ROUTES } from "@/common/routes";
import { AccountControls } from "@/front/components/AccountControls";
import { NavLink } from "@/front/components/NavLink";
import styles from "@/front/styles/components/AppShell.module.scss";

const NAV_ITEMS: { href: string; label: string; roles: Role[] }[] = [
  { href: ROUTES.adminProducts, label: "Productos", roles: ["OWNER"] },
  { href: ROUTES.adminSales, label: "Ventas", roles: ["OWNER"] },
  { href: ROUTES.prices, label: "Precios", roles: ["OWNER", "EMPLOYEE"] },
  { href: ROUTES.mySales, label: "Mis ventas", roles: ["OWNER", "EMPLOYEE"] },
];

type AppShellProps = {
  user: { id: string; username: string; role: Role };
  children: React.ReactNode;
};

export function AppShell({ user, children }: AppShellProps) {
  const items = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.bar}>
          <span className={styles.brand}>Shelf-price</span>
          <AccountControls userId={user.id} username={user.username} />
        </div>
        <nav className={styles.nav} aria-label="Principal">
          {items.map((item) => (
            <NavLink key={item.href} href={item.href} className={styles.navLink}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
