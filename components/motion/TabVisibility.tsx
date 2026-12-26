"use client";

import { useEffect } from "react";

/** Marks <html data-tab-hidden> while the tab is hidden, so CSS can pause long animations. */
export function TabVisibility() {
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => {
      if (document.hidden) root.dataset.tabHidden = "";
      else delete root.dataset.tabHidden;
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      delete root.dataset.tabHidden;
    };
  }, []);

  return null;
}
