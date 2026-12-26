import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** 12-column grid. Children place themselves with col-span / col-start classes. */
export function Grid({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("grid-12 gap-y-10", className)}>{children}</div>;
}
