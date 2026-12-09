"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const CATALOG_POLL_INTERVAL_MS = 60_000;

export function useCatalogAutoRefresh(version: string, onUpdated: () => void) {
  const router = useRouter();
  const versionRef = useRef(version);
  const onUpdatedRef = useRef(onUpdated);

  useEffect(() => {
    versionRef.current = version;
    onUpdatedRef.current = onUpdated;
  });

  useEffect(() => {
    async function check() {
      if (document.visibilityState !== "visible") return;
      try {
        const response = await fetch("/api/catalog/version", { cache: "no-store" });
        if (response.status === 401) return router.refresh();
        if (!response.ok) return;
        const { version: latest } = (await response.json()) as { version: string };
        if (latest !== versionRef.current) {
          versionRef.current = latest;
          router.refresh();
          onUpdatedRef.current();
        }
      } catch {
        return;
      }
    }

    function onVisibilityChange() {
      if (document.visibilityState === "visible") check();
    }

    const interval = setInterval(check, CATALOG_POLL_INTERVAL_MS);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [router]);
}
