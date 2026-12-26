"use client";

import { useEffect, useRef } from "react";
import { HASH_EVENT, parseHash, type HashEventDetail } from "@/lib/hash";

/**
 * Calls `onMatch` with the hint parameters whenever the page hash points at
 * `id`: once on mount (the component may stream in after the page loaded with
 * that hash) and on every later hash applied by HashNav (clicks, back and
 * forward). `match` can widen the test, e.g. any id starting with "programme-".
 */
export function useHashTarget(
  id: string | ((hashId: string) => boolean),
  onMatch: (params: URLSearchParams, hashId: string) => void,
  onOther?: (hashId: string) => void,
) {
  const callbacks = useRef({ onMatch, onOther });
  useEffect(() => {
    callbacks.current = { onMatch, onOther };
  });

  useEffect(() => {
    const matches = (hashId: string) => (typeof id === "function" ? id(hashId) : hashId === id);
    const handle = (hashId: string, params: URLSearchParams) => {
      if (matches(hashId)) callbacks.current.onMatch(params, hashId);
      else callbacks.current.onOther?.(hashId);
    };
    const initial = parseHash(window.location.hash);
    if (initial.id && matches(initial.id)) callbacks.current.onMatch(initial.params, initial.id);

    const listener = (event: Event) => {
      const detail = (event as CustomEvent<HashEventDetail>).detail;
      handle(detail.id, detail.params);
    };
    window.addEventListener(HASH_EVENT, listener);
    return () => window.removeEventListener(HASH_EVENT, listener);
  }, [id]);
}
