"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Select } from "@/components/ui/Select";

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price · low to high" },
  { value: "price-desc", label: "Price · high to low" },
  { value: "vintage-newest", label: "Vintage · newest" },
];

export function SortSelect() {
  const router = useRouter();
  const params = useSearchParams();
  const current = params.get("sort") ?? "featured";
  return (
    <div className="flex items-center gap-3">
      <span className="text-label-caps uppercase text-on-surface-variant">Sort by</span>
      <Select
        aria-label="Sort by"
        value={current}
        options={SORT_OPTIONS}
        onChange={(e) => {
          const next = new URLSearchParams(params);
          if (e.target.value === "featured") next.delete("sort");
          else next.set("sort", e.target.value);
          next.delete("page");
          const qs = next.toString();
          router.replace(qs ? `/collections?${qs}` : "/collections", { scroll: false });
        }}
        className="min-w-[180px]"
      />
    </div>
  );
}
