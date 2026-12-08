import { PagePlaceholder } from "@/front/components/PagePlaceholder";
import { requireRole } from "@/server/auth/guards";

export default async function Page() {
  await requireRole("OWNER", "EMPLOYEE");
  return <PagePlaceholder title="Mis ventas" phase={7} />;
}
