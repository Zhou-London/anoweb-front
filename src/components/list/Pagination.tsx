import Chip from "./Chip";

/** Pages kept visible either side of the current one. */
const WINDOW = 1;

/** First page, last page, and the window around the current one; null marks
 * an elided run and renders as an ellipsis. */
function pageList(page: number, totalPages: number): (number | null)[] {
  const wanted = new Set<number>([1, totalPages]);
  for (let p = page - WINDOW; p <= page + WINDOW; p++) {
    if (p >= 1 && p <= totalPages) wanted.add(p);
  }

  const out: (number | null)[] = [];
  let prev = 0;
  for (const p of [...wanted].sort((a, b) => a - b)) {
    if (prev && p - prev > 1) out.push(null);
    out.push(p);
    prev = p;
  }
  return out;
}

export default function Pagination({
  page,
  totalPages,
  hrefFor,
}: {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-center gap-2 pt-2"
    >
      {page > 1 && (
        <Chip href={hrefFor(page - 1)} ariaLabel="Previous page">
          ← Prev
        </Chip>
      )}

      {pageList(page, totalPages).map((p, i) =>
        p === null ? (
          <span key={`gap-${i}`} aria-hidden className="px-1 text-sm text-muted">
            …
          </span>
        ) : (
          <Chip
            key={p}
            href={hrefFor(p)}
            active={p === page}
            ariaCurrent={p === page ? "page" : undefined}
            ariaLabel={`Page ${p}`}
          >
            {p}
          </Chip>
        ),
      )}

      {page < totalPages && (
        <Chip href={hrefFor(page + 1)} ariaLabel="Next page">
          Next →
        </Chip>
      )}
    </nav>
  );
}
