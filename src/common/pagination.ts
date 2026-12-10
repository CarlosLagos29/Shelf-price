import type { Page } from "@/common/types";

export const PAGE_SIZE = 20;

export type SearchParamValue = string | string[] | undefined;

export function readParam(value: SearchParamValue) {
  return typeof value === "string" ? value : "";
}

export function parsePage(value: SearchParamValue) {
  const page = Number(readParam(value));
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export function pageWindow(total: number, requestedPage: number) {
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);
  return { page, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE };
}

export function paginate<T>(items: T[], requestedPage: number): Page<T> {
  const { page, skip, take } = pageWindow(items.length, requestedPage);
  return { items: items.slice(skip, skip + take), page, total: items.length };
}
