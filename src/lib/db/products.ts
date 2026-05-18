import "server-only";
import type { Product as ProductRow } from "@prisma/client";
import { prisma } from "@/lib/db/client";

export interface ProductView {
  id: string;
  slug: string;
  name: string;
  category: string;
  subcategory: string | null;
  region: string | null;
  vintage: number | null;
  volumeMl: number;
  priceCents: number;
  priceDollars: string;
  story: string;
  notes: string[];
  heroPhoto: string;
  detailPhotos: string[];
  featured: boolean;
  available: boolean;
  sortIndex: number;
  tastingNose: string | null;
  tastingPalate: string | null;
  tastingFinish: string | null;
  // True when the row was inserted within the merchandising window
  // (last 14 days). Drives the "New" tag on product cards.
  isNew: boolean;
}

const NEW_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;

export interface ProductFilter {
  category?: "WINE" | "SPIRIT" | "BEER";
  region?: string;
  maxPriceCents?: number;
  minPriceCents?: number;
}

function formatPrice(cents: number): string {
  const dollars = cents / 100;
  return dollars % 1 === 0 ? `$${dollars.toFixed(0)}` : `$${dollars.toFixed(2)}`;
}

function parseJsonField<T>(raw: string, slug: string, field: string): T {
  try {
    return JSON.parse(raw) as T;
  } catch (cause) {
    throw new Error(`Corrupt JSON in Product[${slug}].${field}`, { cause });
  }
}

function toView(row: ProductRow): ProductView {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    subcategory: row.subcategory,
    region: row.region,
    vintage: row.vintage,
    volumeMl: row.volumeMl,
    priceCents: row.priceCents,
    priceDollars: formatPrice(row.priceCents),
    story: row.story,
    notes: parseJsonField<string[]>(row.notes, row.slug, "notes"),
    heroPhoto: row.heroPhoto,
    detailPhotos: parseJsonField<string[]>(row.detailPhotos, row.slug, "detailPhotos"),
    featured: row.featured,
    available: row.available,
    sortIndex: row.sortIndex,
    tastingNose: row.tastingNose,
    tastingPalate: row.tastingPalate,
    tastingFinish: row.tastingFinish,
    isNew: Date.now() - row.createdAt.getTime() < NEW_WINDOW_MS,
  };
}

export async function getFeaturedProducts(): Promise<ProductView[]> {
  const rows = await prisma.product.findMany({
    where: { featured: true, available: true },
    orderBy: { sortIndex: "asc" },
  });
  return rows.map(toView);
}

export async function getAllAvailableProducts(filter: ProductFilter = {}): Promise<ProductView[]> {
  const priceFilter =
    filter.maxPriceCents !== undefined || filter.minPriceCents !== undefined
      ? {
          priceCents: {
            ...(filter.maxPriceCents !== undefined ? { lte: filter.maxPriceCents } : {}),
            ...(filter.minPriceCents !== undefined ? { gte: filter.minPriceCents } : {}),
          },
        }
      : {};

  const rows = await prisma.product.findMany({
    where: {
      available: true,
      ...(filter.category ? { category: filter.category } : {}),
      ...(filter.region ? { region: { contains: filter.region } } : {}),
      ...priceFilter,
    },
    orderBy: [{ featured: "desc" }, { sortIndex: "asc" }],
  });
  return rows.map(toView);
}

export async function getProductBySlug(slug: string): Promise<ProductView | null> {
  const row = await prisma.product.findUnique({ where: { slug } });
  return row ? toView(row) : null;
}

export async function getProductSlugs(): Promise<string[]> {
  const rows = await prisma.product.findMany({
    where: { available: true },
    select: { slug: true },
  });
  return rows.map((r) => r.slug);
}
