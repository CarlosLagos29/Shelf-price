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

export function paginate<T>(items: T[], requestedPage: number): Page<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);
  return {
    items: items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    page,
    total: items.length,
  };
}
