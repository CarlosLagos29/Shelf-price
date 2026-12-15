"use client";

import { useEffect, useRef } from "react";
import { z } from "zod";
import { SALE_MAX_ITEMS, SALE_MAX_QUANTITY } from "@/common/schemas/sale";

const KEY_PREFIX = "shelf-cart:";
const STORED_CART_TTL_MS = 4 * 60 * 60 * 1000;

const storedCartSchema = z.object({
  savedAt: z.number(),
  items: z
    .array(z.object({ id: z.uuid(), quantity: z.int().min(1).max(SALE_MAX_QUANTITY) }))
    .max(SALE_MAX_ITEMS),
});

export type StoredCartItem = z.infer<typeof storedCartSchema>["items"][number];

export function readStoredCart(key: string) {
  try {
    const parsed = storedCartSchema.safeParse(JSON.parse(localStorage.getItem(key) ?? "null"));
    if (parsed.success && Date.now() - parsed.data.savedAt <= STORED_CART_TTL_MS) {
      return parsed.data.items;
    }
  } catch {}
  return null;
}

export function clearStoredCarts(keepUserId?: string) {
  try {
    const keepKey = keepUserId ? KEY_PREFIX + keepUserId : null;
    const keys = Object.keys(localStorage).filter((key) => key.startsWith(KEY_PREFIX));
    for (const key of keys) {
      if (key !== keepKey || !readStoredCart(key)) localStorage.removeItem(key);
    }
  } catch {}
}

function writeStoredCart(key: string, items: StoredCartItem[]) {
  try {
    if (items.length === 0) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), items }));
  } catch {}
}

export function useStoredCart(
  userId: string,
  items: StoredCartItem[],
  onRestore: (items: StoredCartItem[]) => Promise<void>,
) {
  const key = KEY_PREFIX + userId;
  const isRestoredRef = useRef(false);
  const itemsRef = useRef(items);
  const onRestoreRef = useRef(onRestore);

  useEffect(() => {
    itemsRef.current = items;
    if (isRestoredRef.current) writeStoredCart(key, items);
  }, [key, items]);

  useEffect(() => {
    const stored = readStoredCart(key);
    if (!stored?.length) {
      isRestoredRef.current = true;
      writeStoredCart(key, itemsRef.current);
      return;
    }
    onRestoreRef.current(stored).then(
      () => {
        isRestoredRef.current = true;
        writeStoredCart(key, itemsRef.current);
      },
      () => {},
    );
  }, [key]);
}
