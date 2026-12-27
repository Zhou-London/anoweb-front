import SortSelect from "./SortSelect";

export type SortKey = "name" | "updated";
export type SortDir = "asc" | "desc";

/** Direction a key starts in — mirrors util.SortField's DefaultDir on the
 * backend, so the first click gives the same order the API would. */
const defaultDir: Record<SortKey, SortDir> = { name: "asc", updated: "desc" };

/** Every order the backend whitelists, in display order. */
const OPTIONS: { sort: SortKey; order: SortDir; label: string }[] = [
  { sort: "updated", order: "desc", label: "Newest" },
  { sort: "updated", order: "asc", label: "Oldest" },
  { sort: "name", order: "asc", label: "A–Z" },
  { sort: "name", order: "desc", label: "Z–A" },
];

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
  return (
    <SortSelect
      selected={`${sort}-${order}`}
      options={OPTIONS.map((o) => ({
        id: `${o.sort}-${o.order}`,
        href: hrefFor(o.sort, o.order),
        label: o.label,
      }))}
    />
  );
}
