import { AppShell } from "@/front/components/AppShell";
import { requireUser } from "@/server/auth/guards";

export default async function ProtectedLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await requireUser();
  return <AppShell user={user}>{children}</AppShell>;
}
