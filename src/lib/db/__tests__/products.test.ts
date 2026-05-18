// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

const mocks = vi.hoisted(() => ({
  findMany: vi.fn(),
  findUnique: vi.fn(),
}));

vi.mock("@/lib/db/client", () => ({
  prisma: { product: { findMany: mocks.findMany, findUnique: mocks.findUnique } },
}));

import { getFeaturedProducts, getProductBySlug, type ProductView } from "@/lib/db/products";

const baseRow = {
  id: "1",
  slug: "a",
  name: "A",
  category: "WINE",
  subcategory: null,
  region: "Italy",
  vintage: 2020,
  volumeMl: 750,
  priceCents: 1000,
  story: "x",
  notes: JSON.stringify(["earthy"]),
  heroPhoto: "/p/a.webp",
  detailPhotos: JSON.stringify(["/p/a.webp"]),
  featured: true,
  available: true,
  sortIndex: 1,
  createdAt: new Date("2026-01-01T00:00:00Z"),
  updatedAt: new Date("2026-01-01T00:00:00Z"),
  tastingNose: null,
  tastingPalate: null,
  tastingFinish: null,
};

describe("getFeaturedProducts", () => {
  beforeEach(() => {
    mocks.findMany.mockReset();
    mocks.findUnique.mockReset();
  });

  it("returns parsed featured products ordered by sortIndex", async () => {
    mocks.findMany.mockResolvedValue([baseRow]);

    const result: ProductView[] = await getFeaturedProducts();

    expect(mocks.findMany).toHaveBeenCalledWith({
      where: { featured: true, available: true },
      orderBy: { sortIndex: "asc" },
    });
    expect(result).toEqual([
      {
        id: "1",
        slug: "a",
        name: "A",
        category: "WINE",
        subcategory: null,
        region: "Italy",
        vintage: 2020,
        volumeMl: 750,
        priceCents: 1000,
        priceDollars: "$10",
        story: "x",
        notes: ["earthy"],
        heroPhoto: "/p/a.webp",
        detailPhotos: ["/p/a.webp"],
        featured: true,
        available: true,
        sortIndex: 1,
        tastingNose: null,
        tastingPalate: null,
        tastingFinish: null,
        // baseRow's createdAt is 2026-01-01, well outside the 14-day
        // merchandising window, so isNew is false here.
        isNew: false,
      },
    ]);
  });

  it("throws a contextual error on malformed JSON in notes", async () => {
    mocks.findMany.mockResolvedValue([{ ...baseRow, notes: "{not-json" }]);
    await expect(getFeaturedProducts()).rejects.toThrow(/Product\[a\]\.notes/);
  });
});

describe("getProductBySlug", () => {
  beforeEach(() => {
    mocks.findMany.mockReset();
    mocks.findUnique.mockReset();
  });

  it("returns a parsed view when the row exists", async () => {
    mocks.findUnique.mockResolvedValue(baseRow);
    const view = await getProductBySlug("a");
    expect(mocks.findUnique).toHaveBeenCalledWith({ where: { slug: "a" } });
    expect(view?.slug).toBe("a");
    expect(view?.priceDollars).toBe("$10");
  });

  it("returns null when no row matches", async () => {
    mocks.findUnique.mockResolvedValue(null);
    expect(await getProductBySlug("missing")).toBeNull();
  });
});

describe("getAllAvailableProducts", () => {
  beforeEach(() => {
    mocks.findMany.mockReset();
    mocks.findUnique.mockReset();
  });

  it("filters by category and orders featured first", async () => {
    mocks.findMany.mockResolvedValue([{ ...baseRow, category: "WINE" }]);
    const { getAllAvailableProducts } = await import("@/lib/db/products");
    const result = await getAllAvailableProducts({ category: "WINE" });
    expect(mocks.findMany).toHaveBeenCalledWith({
      where: { available: true, category: "WINE" },
      orderBy: [{ featured: "desc" }, { sortIndex: "asc" }],
    });
    expect(result[0].category).toBe("WINE");
  });

  it("applies all filter dimensions when given", async () => {
    mocks.findMany.mockResolvedValue([]);
    const { getAllAvailableProducts } = await import("@/lib/db/products");
    await getAllAvailableProducts({
      category: "SPIRIT",
      region: "Kentucky",
      minPriceCents: 2000,
      maxPriceCents: 6000,
    });
    expect(mocks.findMany).toHaveBeenCalledWith({
      where: {
        available: true,
        category: "SPIRIT",
        region: { contains: "Kentucky" },
        priceCents: { lte: 6000, gte: 2000 },
      },
      orderBy: [{ featured: "desc" }, { sortIndex: "asc" }],
    });
  });
});
