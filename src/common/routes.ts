import type { Role } from "@/generated/prisma/enums";

export const ROUTES = {
  login: "/login",
  prices: "/prices",
  sale: "/sale",
  mySales: "/my-sales",
  adminProducts: "/admin/products",
  adminSales: "/admin/sales",
} as const;

export function homeForRole(role: Role) {
  return role === "OWNER" ? ROUTES.adminProducts : ROUTES.prices;
}
