import { Link } from "next-view-transitions";
import { cn } from "@/lib/cn";

interface Props {
  currentPage: number;
  totalPages: number;
  buildHref: (page: number) => string;
}

export function Pagination({ currentPage, totalPages, buildHref }: Props) {
  if (totalPages <= 1) return null;
  const pages: (number | "ellipsis")[] = [];
  if (totalPages <= 7) {
    for (let p = 1; p <= totalPages; p++) pages.push(p);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push("ellipsis");
    for (
      let p = Math.max(2, currentPage - 1);
      p <= Math.min(totalPages - 1, currentPage + 1);
      p++
    ) {
      pages.push(p);
    }
    if (currentPage < totalPages - 2) pages.push("ellipsis");
    pages.push(totalPages);
  }

  return (
    <nav aria-label="Pagination" className="flex items-center gap-2">
      {currentPage > 1 && (
        <Link
          href={buildHref(currentPage - 1)}
          className="rounded px-3 py-1.5 text-body-md text-on-surface-variant hover:text-secondary"
          aria-label="Previous page"
        >
          ‹
        </Link>
      )}
      {pages.map((p, i) =>
        p === "ellipsis" ? (
          <span key={`e${i}`} aria-hidden className="px-2 text-on-surface-variant">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={buildHref(p)}
            aria-current={p === currentPage ? "page" : undefined}
            className={cn(
              "rounded px-3 py-1.5 text-body-md transition-colors duration-300",
              p === currentPage
                ? "bg-surface-container-high text-on-surface"
                : "text-on-surface-variant hover:text-secondary",
            )}
          >
            {p}
          </Link>
        ),
      )}
      {currentPage < totalPages && (
        <Link
          href={buildHref(currentPage + 1)}
          className="rounded px-3 py-1.5 text-body-md text-on-surface-variant hover:text-secondary"
          aria-label="Next page"
        >
          ›
        </Link>
      )}
    </nav>
  );
}
