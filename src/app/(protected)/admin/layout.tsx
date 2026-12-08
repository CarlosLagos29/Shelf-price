import { requireRole } from "@/server/auth/guards";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireRole("OWNER");
  return children;
}
