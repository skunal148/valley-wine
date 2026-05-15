import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { TopNav } from "@/components/ui/TopNav";
import { Footer } from "@/components/ui/Footer";
import { Container } from "@/components/ui/Container";
import { Chip } from "@/components/ui/Chip";
import { PriceTag } from "@/components/ui/PriceTag";
import { MotionStagger, MotionStaggerItem } from "@/components/ui/MotionStagger";
import { MotionWords } from "@/components/ui/MotionWords";
import { AddToCollectionButton } from "./AddToCollectionButton.client";
import { getProductBySlug, getProductSlugs } from "@/lib/db/products";
import { buildMetadata } from "@/lib/seo/metadata";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return buildMetadata({ title: "Not found", path: `/c/${slug}` });
  return buildMetadata({
    title: product.name,
    description: product.story,
    path: `/c/${slug}`,
    ogImage: product.heroPhoto,
  });
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const tasting =
    product.tastingNose || product.tastingPalate || product.tastingFinish
      ? [
          { key: "Nose", value: product.tastingNose },
          { key: "Palate", value: product.tastingPalate },
          { key: "Finish", value: product.tastingFinish },
        ].filter((row) => row.value !== null)
      : null;

  return (
    <>
      <TopNav />
      <main className="bg-surface py-section-sm text-on-surface md:py-section">
        <Container>
          <Link
            href="/collections"
            className="text-label-caps uppercase text-on-surface-variant transition-colors duration-300 hover:text-secondary"
          >
            ← Back to collections
          </Link>
          <div className="mt-8 grid gap-12 md:grid-cols-2 md:items-start">
            <div className="relative aspect-[3/4] overflow-hidden rounded bg-surface-container">
              <Image
                src={product.heroPhoto}
                alt={product.name}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-contain p-12"
                priority
              />
            </div>
            <MotionStagger whileInView={false} stagger={0.12}>
              <MotionStaggerItem>
                <div className="flex flex-wrap items-center gap-3">
                  {product.featured && <Chip variant="oak-outline">LIMITED EDITION</Chip>}
                  <span className="text-label-caps uppercase text-on-surface-variant">
                    {(product.subcategory ?? product.category).toUpperCase()}
                    {product.vintage ? ` · VINTAGE ${product.vintage}` : ""}
                  </span>
                </div>
              </MotionStaggerItem>
              <MotionStaggerItem>
                <h1 className="mt-6 font-display text-display-lg-mobile leading-tight md:text-[48px]">
                  <MotionWords text={product.name} stagger={0.07} />
                </h1>
              </MotionStaggerItem>
              <MotionStaggerItem>
                <p className="mt-6 text-body-md text-on-surface-variant">{product.story}</p>
              </MotionStaggerItem>
              <MotionStaggerItem>
                <div className="mt-6">
                  <PriceTag priceDollars={product.priceDollars} volumeMl={product.volumeMl} />
                </div>
              </MotionStaggerItem>

              {tasting ? (
                <MotionStaggerItem>
                  <div className="mt-10 border-t border-outline-variant pt-8">
                    <h2 className="text-label-caps uppercase text-secondary">Tasting Profile</h2>
                    <dl className="mt-4 space-y-3 text-body-md">
                      {tasting.map((row) => (
                        <div key={row.key} className="grid grid-cols-[max-content_1fr] gap-x-6">
                          <dt className="pt-0.5 text-label-caps uppercase text-on-surface-variant">
                            {row.key}
                          </dt>
                          <dd className="text-on-surface">{row.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </MotionStaggerItem>
              ) : (
                product.notes.length > 0 && (
                  <MotionStaggerItem>
                    <div className="mt-10 border-t border-outline-variant pt-8">
                      <h2 className="text-label-caps uppercase text-secondary">Notes</h2>
                      <p className="mt-2 text-body-md text-on-surface">{product.notes.join(" · ")}</p>
                    </div>
                  </MotionStaggerItem>
                )
              )}

              <MotionStaggerItem>
                <div className="mt-12">
                  <AddToCollectionButton
                    slug={product.slug}
                    name={product.name}
                    heroPhoto={product.heroPhoto}
                    priceDollars={product.priceDollars}
                  />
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
