import { getSession } from "@/server/auth/guards";
import { getCatalogVersion } from "@/server/products/queries";

export async function GET() {
  if (!(await getSession())) {
    return Response.json({ error: "Sesión vencida." }, { status: 401 });
  }
  return Response.json(
    { version: await getCatalogVersion() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
