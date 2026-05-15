import Image from "next/image";
import { Link } from "next-view-transitions";
import type { ProductView } from "@/lib/db/products";

interface Props {
  product: ProductView;
  showCategory?: boolean;
}

export function ProductCard({ product, showCategory = false }: Props) {
  const eyebrow = product.featured
    ? "RARE FIND"
    : product.region
      ? product.region.toUpperCase()
      : showCategory
        ? product.category
        : null;

  return (
    <Link href={`/c/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden rounded bg-surface-container">
        {product.featured && (
          <span className="absolute left-4 top-4 z-10 inline-flex items-center rounded-sm border border-secondary px-2 py-1 text-label-caps uppercase text-secondary">
            Rare find
          </span>
        )}
        <Image
          src={product.heroPhoto}
          alt={product.name}
          fill
          sizes="(min-width: 1280px) 20vw, (min-width: 768px) 33vw, 50vw"
          className="object-contain p-10 transition-transform duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-105"
        />
      </div>
      <div className="mt-6 text-center">
        <h3 className="font-display text-headline-sm text-on-surface">{product.name}</h3>
        {eyebrow && (
          <p className="mt-2 text-label-caps uppercase text-on-surface-variant">{eyebrow}</p>
        )}
        <p className="mt-3 text-body-md text-secondary">{product.priceDollars}</p>
      </div>
    </Link>
  );
}
