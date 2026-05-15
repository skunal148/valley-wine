"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FilterCheckbox } from "@/components/ui/FilterCheckbox";

interface Props {
  categoryCounts: Record<string, number>;
  priceBucketCounts: Record<string, number>;
}

const CATEGORIES = [
  { value: "WINE", label: "Wine" },
  { value: "SPIRIT", label: "Spirits" },
  { value: "BEER", label: "Beer" },
];

const PRICE_BUCKETS = [
  { id: "under-30", label: "Under $30", min: 0, max: 2999 },
  { id: "30-60", label: "$30 – $60", min: 3000, max: 5999 },
  { id: "60-120", label: "$60 – $120", min: 6000, max: 11999 },
  { id: "over-120", label: "$120+", min: 12000, max: undefined },
];

export function FilterRail({ categoryCounts, priceBucketCounts }: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const category = params.get("category") ?? "";
  const priceBucket = params.get("priceBucket") ?? "";

  function update(key: string, value: string | null) {
    const next = new URLSearchParams(params);
    if (value === null || value === "") next.delete(key);
    else next.set(key, value);
    next.delete("page"); // reset pagination on filter change
    const qs = next.toString();
    router.replace(qs ? `/collections?${qs}` : "/collections", { scroll: false });
  }

  function clearAll() {
    router.replace("/collections", { scroll: false });
  }

  const hasFilters = category !== "" || priceBucket !== "";

  return (
    <aside className="space-y-10">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-headline-sm">Filters</h2>
        {hasFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="text-label-caps uppercase text-on-surface-variant transition-colors duration-300 hover:text-secondary"
          >
            Clear all
          </button>
        )}
      </div>

      <div>
        <h3 className="font-display text-headline-sm">Category</h3>
        <div className="mt-4 space-y-2">
          {CATEGORIES.map((c) => (
            <FilterCheckbox
              key={c.value}
              id={`cat-${c.value}`}
              label={c.label}
              count={categoryCounts[c.value]}
              checked={category === c.value}
              onChange={(checked) => update("category", checked ? c.value : null)}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-display text-headline-sm">Price</h3>
        <div className="mt-4 space-y-2">
          {PRICE_BUCKETS.map((b) => (
            <FilterCheckbox
              key={b.id}
              id={`price-${b.id}`}
              label={b.label}
              count={priceBucketCounts[b.id]}
              checked={priceBucket === b.id}
              onChange={(checked) => update("priceBucket", checked ? b.id : null)}
            />
          ))}
        </div>
      </div>
    </aside>
  );
}
