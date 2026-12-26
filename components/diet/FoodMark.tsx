import { cn } from "@/lib/cn";
import { FOOD_MARK_LABELS, foodMark, type FoodMark as Mark } from "@/lib/diet";

/**
 * Indian-style food mark: a square outline with a filled dot (vegetarian,
 * India green) or a filled triangle (egg and non-vegetarian, brown). The mark
 * is never the only cue: a text alternative follows it for screen readers,
 * and the legend explains the shapes. The mark carries its own white square,
 * as on food packs, so it reads on green and glass as well as on white.
 */
export function FoodMarkIcon({ mark, className }: { mark: Mark; className?: string }) {
  const veg = mark === "veg";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-4 shrink-0 items-center justify-center border-2 bg-panel-light",
        veg ? "border-accent-green" : "border-non-veg",
        className,
      )}
    >
      {veg ? (
        <span className="size-2 rounded-full bg-accent-green" />
      ) : (
        <span className="size-0 border-x-[5px] border-b-[8px] border-x-transparent border-b-non-veg" />
      )}
    </span>
  );
}

/** One food item with its mark and a text alternative. */
export function FoodItem({ item, className }: { item: string; className?: string }) {
  const mark = foodMark(item);
  return (
    <span className={cn("flex items-start gap-3", className)}>
      <FoodMarkIcon mark={mark} className="mt-[0.3em]" />
      <span>
        {item}
        <span className="sr-only"> ({FOOD_MARK_LABELS[mark]})</span>
      </span>
    </span>
  );
}

/** Legend for the marks. */
export function FoodMarkLegend({ showNonVeg }: { showNonVeg: boolean }) {
  return (
    <p className="text-meta flex flex-wrap items-center gap-x-5 gap-y-2 font-semibold text-fg-muted uppercase">
      <span className="inline-flex items-center gap-2">
        <FoodMarkIcon mark="veg" /> Vegetarian
      </span>
      {showNonVeg ? (
        <span className="inline-flex items-center gap-2">
          <FoodMarkIcon mark="non-veg" /> Egg or non-vegetarian
        </span>
      ) : null}
    </p>
  );
}
