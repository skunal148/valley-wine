import Link from "next/link";

interface Category {
  // Key used to look up label counts — matches Product.category in the DB
  // ("WINE", "SPIRIT", "BEER").
  key: string;
  label: string;
  blurb: string;
  href: string;
  // Tailwind background gradient classes — different palette per tile
  // so the tiles are scannable at a glance.
  tone: string;
}

const CATEGORIES: Category[] = [
  {
    key: "WINE",
    label: "Wine",
    blurb: "Reds, whites, rosés — selected by region.",
    href: "/collections?category=WINE",
    tone: "from-[#3a0a14] to-[#0d0306]",
  },
  {
    key: "SPIRIT",
    label: "Spirits",
    blurb: "Whiskey, gin, agave, and the occasional rarity.",
    href: "/collections?category=SPIRIT",
    tone: "from-[#3a2210] to-[#0f0905]",
  },
  {
    key: "BEER",
    label: "Beer",
    blurb: "Local taps, imports, and seasonal small-batches.",
    href: "/collections?category=BEER",
    tone: "from-[#1c2a18] to-[#0a1308]",
  },
];

interface Props {
  counts?: Record<string, number>;
}

/**
 * Front-door discovery tiles for the home page. Each tile links into the
 * pre-filtered /collections view for that category. `counts` is optional
 * — when passed (e.g. by the home page that already queries products),
 * the tile shows the label count to set expectations.
 */
export function CategoryGrid({ counts }: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {CATEGORIES.map((c) => (
        <Link
          key={c.key}
          href={c.href}
          className="group relative flex h-64 flex-col justify-end overflow-hidden rounded border border-outline-variant p-6 transition-all duration-300 hover:-translate-y-1 hover:border-secondary"
        >
          <div
            aria-hidden
            className={`absolute inset-0 bg-gradient-to-br ${c.tone} opacity-70 transition-opacity duration-300 group-hover:opacity-90`}
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-surface via-surface/40 to-transparent"
          />
          <div className="relative z-10">
            {counts?.[c.key] !== undefined && (
              <p className="text-label-caps uppercase text-secondary">
                {counts[c.key]} labels
              </p>
            )}
            <h3 className="mt-2 font-display text-display-lg-mobile leading-none text-on-surface">
              {c.label}
            </h3>
            <p className="mt-3 text-body-md text-on-surface-variant">{c.blurb}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
