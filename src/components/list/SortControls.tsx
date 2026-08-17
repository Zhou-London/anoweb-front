import Chip from "./Chip";

export type SortKey = "name" | "updated";
export type SortDir = "asc" | "desc";

/** Direction a key starts in — mirrors util.SortField's DefaultDir on the
 * backend, so the first click gives the same order the API would. */
const defaultDir: Record<SortKey, SortDir> = { name: "asc", updated: "desc" };

/** The chip says what you'd be looking at, not what the click does. */
const labels: Record<SortKey, Record<SortDir, string>> = {
  name: { asc: "A–Z", desc: "Z–A" },
  updated: { asc: "Oldest", desc: "Newest" },
};

/** Narrows ?sort= / ?order= to the pair the backend whitelists. */
export function parseSort(
  sort?: string,
  order?: string,
  fallback: SortKey = "updated",
): { sort: SortKey; order: SortDir } {
  const key: SortKey = sort === "name" || sort === "updated" ? sort : fallback;
  const dir: SortDir =
    order === "asc" || order === "desc" ? order : defaultDir[key];
  return { sort: key, order: dir };
}

export default function SortControls({
  sort,
  order,
  hrefFor,
}: {
  sort: SortKey;
  order: SortDir;
  /** Link for a given sort pair. Should drop ?page= — the row at offset 30 of
   * an A-Z list is nowhere near the row at offset 30 of a by-date list. */
  hrefFor: (sort: SortKey, order: SortDir) => string;
}) {
  const keys: SortKey[] = ["updated", "name"];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs text-muted">Sort</span>
      {keys.map((key) => {
        const active = key === sort;
        // Clicking the active chip flips it; an inactive one starts at its
        // natural direction.
        const next: SortDir = active
          ? order === "asc"
            ? "desc"
            : "asc"
          : defaultDir[key];
        const shown = labels[key][active ? order : defaultDir[key]];
        return (
          <Chip
            key={key}
            href={hrefFor(key, next)}
            active={active}
            ariaCurrent={active ? "true" : undefined}
            ariaLabel={`Sort by ${labels[key][next]}`}
          >
            {shown}
          </Chip>
        );
      })}
    </div>
  );
}
