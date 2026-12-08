import { redirect } from "next/navigation";
import { homeForRole } from "@/common/routes";
import { requireUser } from "@/server/auth/guards";

export default async function HomePage() {
  const user = await requireUser();
  redirect(homeForRole(user.role));
}
