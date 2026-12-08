import { PagePlaceholder } from "@/front/components/PagePlaceholder";
import { requireRole } from "@/server/auth/guards";

export default async function Page() {
  await requireRole("OWNER");
  return <PagePlaceholder title="Productos" phase={5} />;
}
