import { isValidDay, todayInTZ } from "@/common/dates";
import { MySalesView } from "@/front/views/MySalesView";
import { requireRole } from "@/server/auth/guards";
import { listUserSalesForDay } from "@/server/sales/queries";

type MySalesPageProps = {
  searchParams: Promise<{ date?: string | string[] }>;
};

export default async function MySalesPage({ searchParams }: MySalesPageProps) {
  const user = await requireRole("OWNER", "EMPLOYEE");
  const { date } = await searchParams;
  const today = todayInTZ();
  const day = typeof date === "string" && isValidDay(date) && date <= today ? date : today;
  const sales = await listUserSalesForDay(user.id, day);
  return <MySalesView key={day} day={day} today={today} sales={sales} />;
}
