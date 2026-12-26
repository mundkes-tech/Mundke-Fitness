import type { Programme } from "@/lib/data";
import { levelLabel } from "@/lib/format";

/**
 * Rows of the spec-sheet list on each /programmes band, built only from the
 * programme's own fields. A row whose field is empty is left out.
 */
export type DetailRow =
  | { label: "Good for"; items: string[] }
  | { label: "Level" | "What to expect"; text: string };

export function programmeDetailRows(programme: Pick<Programme, "goodFor" | "level" | "whatToExpect">): DetailRow[] {
  const rows: DetailRow[] = [];
  const goodFor = programme.goodFor.map((item) => item.trim()).filter(Boolean);
  if (goodFor.length > 0) rows.push({ label: "Good for", items: goodFor });
  if (programme.level) rows.push({ label: "Level", text: levelLabel(programme.level) });
  const expect = programme.whatToExpect.trim();
  if (expect) rows.push({ label: "What to expect", text: expect });
  return rows;
}
