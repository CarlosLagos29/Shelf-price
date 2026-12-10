import { isValidDay, todayInTZ } from "@/common/dates";
import { parsePage, readParam, type SearchParamValue } from "@/common/pagination";
import { MySalesView } from "@/front/views/MySalesView";
import { requireRole } from "@/server/auth/guards";
import { listUserSalesForDay } from "@/server/sales/queries";

type MySalesPageProps = {
  searchParams: Promise<{ date?: SearchParamValue; page?: SearchParamValue }>;
};

export default async function MySalesPage({ searchParams }: MySalesPageProps) {
  const user = await requireRole("EMPLOYEE");
  const params = await searchParams;
  const date = readParam(params.date);
  const today = todayInTZ();
  const day = isValidDay(date) && date <= today ? date : today;
  const { sales, summary } = await listUserSalesForDay(user.id, day, parsePage(params.page));
  return <MySalesView day={day} today={today} sales={sales} summary={summary} />;
}
