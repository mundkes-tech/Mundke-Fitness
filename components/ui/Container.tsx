import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Max 1480px content width with fluid side padding. */
export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("container-site", className)}>{children}</div>;
}
