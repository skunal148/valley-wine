import type { ProductView } from "@/lib/db/products";
import { ProductCard } from "./ProductCard";

export function ProductGrid({
  products,
  columns = "auto",
}: {
  products: ProductView[];
  columns?: "auto" | "three";
}) {
  if (products.length === 0) {
    return (
      <p className="py-24 text-center font-display text-headline-sm text-on-surface-variant">
        Nothing matches that filter.
      </p>
    );
  }
  const colsClass =
    columns === "three"
      ? "md:grid-cols-3"
      : "md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";
  return (
    <ul className={`grid grid-cols-2 gap-gutter ${colsClass}`}>
      {products.map((p) => (
        <li key={p.slug}>
          <ProductCard product={p} />
        </li>
      ))}
    </ul>
  );
}
