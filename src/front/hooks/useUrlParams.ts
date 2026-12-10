"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

const SEARCH_DEBOUNCE_MS = 300;

export type ParamChanges = Record<string, string | null>;

export function buildUrl(pathname: string, current: URLSearchParams, changes: ParamChanges) {
  const params = new URLSearchParams(current);
  for (const [key, value] of Object.entries(changes)) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
  const queryString = params.toString();
  return queryString ? `${pathname}?${queryString}` : pathname;
}

export function useUrlParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const hrefWith = useCallback(
    (changes: ParamChanges) => buildUrl(pathname, searchParams, changes),
    [pathname, searchParams],
  );

  const setParams = useCallback(
    (changes: ParamChanges) => router.replace(hrefWith(changes), { scroll: false }),
    [router, hrefWith],
  );

  return { hrefWith, setParams };
}

export function useDebouncedSearch(urlQuery: string) {
  const { setParams } = useUrlParams();
  const [query, setQuery] = useState(urlQuery);
  const [sent, setSent] = useState(urlQuery);
  const [seen, setSeen] = useState(urlQuery);

  if (urlQuery !== seen) {
    setSeen(urlQuery);
    if (urlQuery !== sent) {
      setSent(urlQuery);
      setQuery(urlQuery);
    }
  }

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed === sent) return;
    const timeout = setTimeout(() => {
      setSent(trimmed);
      setParams({ q: trimmed || null, page: null });
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timeout);
  }, [query, sent, setParams]);

  return [query, setQuery] as const;
}
