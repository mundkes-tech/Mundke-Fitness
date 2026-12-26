import { gym } from "@/lib/gym";
import { cn } from "@/lib/cn";

/** The gym name in the display face with a small saffron block. Size it with font-size. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("display inline-flex items-baseline gap-[0.12em] leading-none", className)}>
      {gym.name}
      <span aria-hidden="true" className="inline-block size-[0.2em] bg-accent" />
    </span>
  );
}
