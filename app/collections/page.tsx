import { TopNav } from "@/components/ui/TopNav";
import { Footer } from "@/components/ui/Footer";
import { Container } from "@/components/ui/Container";
import { ProductGrid } from "@/components/ui/ProductGrid";
import { Pagination } from "@/components/ui/Pagination";
import { MotionStagger, MotionStaggerItem } from "@/components/ui/MotionStagger";
import { getAllAvailableProducts, type ProductView, type ProductFilter } from "@/lib/db/products";
import { buildMetadata } from "@/lib/seo/metadata";
import { FilterRail } from "./FilterRail.client";
import { SortSelect } from "./SortSelect.client";

export const metadata = buildMetadata({
  title: "Curated Collections",
  description: "Thirty bottles, hand-picked. Wine, spirits, and beer.",
  path: "/collections",
});
export const revalidate = 3600;

const PAGE_SIZE = 12;

const PRICE_BUCKETS: Record<string, { min: number; max?: number }> = {
  "under-30": { min: 0, max: 2999 },
  "30-60": { min: 3000, max: 5999 },
  "60-120": { min: 6000, max: 11999 },
  "over-120": { min: 12000 },
};

function sortProducts(rows: ProductView[], sort: string): ProductView[] {
  const copy = [...rows];
  if (sort === "price-asc") return copy.sort((a, b) => a.priceCents - b.priceCents);
  if (sort === "price-desc") return copy.sort((a, b) => b.priceCents - a.priceCents);
  if (sort === "vintage-newest") {
    return copy.sort((a, b) => (b.vintage ?? 0) - (a.vintage ?? 0));
  }
  // featured (default): already ordered by [featured desc, sortIndex asc]
  return copy;
}

function bucketFor(priceCents: number): string {
  for (const [id, range] of Object.entries(PRICE_BUCKETS)) {
    if (priceCents >= range.min && (range.max === undefined || priceCents <= range.max)) {
      return id;
    }
  }
  return "over-120";
}

export default async function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    priceBucket?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  const sp = await searchParams;
  const category =
    sp.category === "WINE" || sp.category === "SPIRIT" || sp.category === "BEER"
      ? sp.category
      : undefined;
  const bucket = sp.priceBucket && PRICE_BUCKETS[sp.priceBucket] ? sp.priceBucket : undefined;
  const sort = sp.sort ?? "featured";
  const page = Math.max(1, Number(sp.page) || 1);

  const filter: ProductFilter = {
    ...(category ? { category } : {}),
    ...(bucket
      ? {
          minPriceCents: PRICE_BUCKETS[bucket].min,
          maxPriceCents: PRICE_BUCKETS[bucket].max,
        }
      : {}),
  };

  const filtered = sortProducts(await getAllAvailableProducts(filter), sort);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // For the rail counts — recompute against the unfiltered set.
  const all = await getAllAvailableProducts();
  const categoryCounts = all.reduce<Record<string, number>>((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});
  const priceBucketCounts = all.reduce<Record<string, number>>((acc, p) => {
    const b = bucketFor(p.priceCents);
    acc[b] = (acc[b] || 0) + 1;
    return acc;
  }, {});

  function buildHref(p: number): string {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (bucket) params.set("priceBucket", bucket);
    if (sort !== "featured") params.set("sort", sort);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return qs ? `/collections?${qs}` : "/collections";
  }

  return (
    <>
      <TopNav />
      <main className="bg-surface py-section-sm text-on-surface md:py-section">
        <Container>
          <div className="grid gap-12 md:grid-cols-[260px_1fr]">
            <FilterRail categoryCounts={categoryCounts} priceBucketCounts={priceBucketCounts} />
            <MotionStagger whileInView={false} stagger={0.1}>
              <MotionStaggerItem>
                <div>
                  <h1 className="font-display text-headline-md md:text-display-lg-mobile">
                    Curated Collections
                  </h1>
                  <p className="mt-2 text-body-md text-on-surface-variant">
                    Explore our selection of exceptionally aged spirits and hand-picked bottles.
                  </p>
                </div>
              </MotionStaggerItem>
              <MotionStaggerItem>
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <p className="text-label-caps uppercase text-on-surface-variant">
                    {filtered.length} {filtered.length === 1 ? "bottle" : "bottles"}
                  </p>
                  <SortSelect />
                </div>
              </MotionStaggerItem>
              <MotionStaggerItem>
                <ProductGrid products={paged} columns="three" />
              </MotionStaggerItem>
              <MotionStaggerItem>
                <div className="mt-12 flex justify-center">
                  <Pagination currentPage={page} totalPages={totalPages} buildHref={buildHref} />
                </div>
              </MotionStaggerItem>
            </MotionStagger>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
