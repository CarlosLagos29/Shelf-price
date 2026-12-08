import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { homeForRole } from "@/common/routes";
import { LoginView } from "@/front/views/LoginView";
import { getCurrentUser } from "@/server/auth/guards";

export const metadata: Metadata = { title: "Ingresar · Shelf-price" };

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect(homeForRole(user.role));
  return <LoginView />;
}
