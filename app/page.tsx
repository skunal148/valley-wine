import { TopNav } from "@/components/ui/TopNav";
import { Footer } from "@/components/ui/Footer";
import { HeroSection } from "@/components/ui/HeroSection";
import { ProductGrid } from "@/components/ui/ProductGrid";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Container } from "@/components/ui/Container";
import { GoogleMap } from "@/components/ui/GoogleMap";
import { MotionStagger, MotionStaggerItem } from "@/components/ui/MotionStagger";
import { FeaturesStrip } from "@/components/ui/FeaturesStrip";
import { CategoryGrid } from "@/components/ui/CategoryGrid";
import { buildMetadata } from "@/lib/seo/metadata";
import { getFeaturedProducts, getAllAvailableProducts } from "@/lib/db/products";
import hero from "@/content/hero.json";
import store from "@/content/store.json";

export const metadata = buildMetadata({ path: "/" });
export const revalidate = 3600;

export default async function HomePage() {
  const [featured, allAvailable] = await Promise.all([
    getFeaturedProducts(),
    getAllAvailableProducts(),
  ]);
  const categoryCounts: Record<string, number> = {};
  for (const p of allAvailable) {
    categoryCounts[p.category] = (categoryCounts[p.category] ?? 0) + 1;
  }

  return (
    <>
      <TopNav />
      <main className="bg-surface text-on-surface">
        <HeroSection
          kicker={hero.kicker}
          headline={hero.headline}
          subhead={hero.subhead}
          primaryCta={hero.primaryCta}
          secondaryCta={hero.secondaryCta}
        />

        <FeaturesStrip />

        {/* Front-door discovery — three category tiles into /collections */}
        <section className="py-section-sm md:py-section">
          <Container>
            <MotionStagger stagger={0.12}>
              <MotionStaggerItem>
                <SectionHeading
                  eyebrow="Browse by category"
                  headline="A small, considered shelf."
                  align="center"
                />
              </MotionStaggerItem>
              <MotionStaggerItem className="mt-10">
                <CategoryGrid counts={categoryCounts} />
              </MotionStaggerItem>
            </MotionStagger>
          </Container>
        </section>

        {/* Featured section */}
        <section className="py-section-sm md:py-section">
          <Container>
            <MotionStagger stagger={0.12}>
              <MotionStaggerItem>
                <SectionHeading
                  eyebrow={hero.featuredSection.eyebrow}
                  headline={hero.featuredSection.headline}
                  subhead={hero.featuredSection.subhead}
                  align="center"
                />
              </MotionStaggerItem>
              <MotionStaggerItem className="mt-12">
                <ProductGrid products={featured.slice(0, 3)} columns="three" />
              </MotionStaggerItem>
            </MotionStagger>
          </Container>
        </section>

        {/* Heritage section */}
        <section className="bg-surface-container-low py-section-sm md:py-section">
          <Container>
            <MotionStagger stagger={0.1}>
              <MotionStaggerItem>
                <div className="mx-auto max-w-prose text-center">
                  <p className="text-label-caps uppercase text-secondary">
                    {hero.heritageSection.eyebrow}
                  </p>
                  <h2 className="mt-3 font-display text-headline-md md:text-display-lg-mobile">
                    {hero.heritageSection.headline}
                  </h2>
                  <p className="mt-6 text-body-lg text-on-surface-variant">
                    {hero.heritageSection.body}
                  </p>
                </div>
              </MotionStaggerItem>
            </MotionStagger>
          </Container>
        </section>

        {/* Visit section */}
        <section className="py-section-sm md:py-section">
          <Container>
            <MotionStagger stagger={0.12}>
              <MotionStaggerItem>
                <SectionHeading
                  eyebrow={hero.visitSection.eyebrow}
                  headline={hero.visitSection.headline}
                  align="center"
                />
              </MotionStaggerItem>
              <MotionStaggerItem className="mt-12">
                <div className="grid gap-12 md:grid-cols-2">
                  <div className="rounded bg-surface-container p-8">
                    <p className="text-body-md text-on-surface">
                      {store.addressLine1}
                      <br />
                      {store.city}, {store.state} {store.zip}
                      <br />
                      <a
                        href={`tel:${store.phoneTel}`}
                        className="text-secondary transition-colors duration-300 hover:text-tertiary"
                      >
                        {store.phone}
                      </a>
                    </p>
                    <dl className="mt-6 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-body-md">
                      {store.hours.map((h) => (
                        <div key={h.days} className="contents">
                          <dt className="text-on-surface">{h.days}</dt>
                          <dd className="text-on-surface-variant">
                            {h.open} – {h.close}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  <GoogleMap />
                </div>
              </MotionStaggerItem>
            </MotionStagger>
          </Container>
        </section>
      </main>
      <Footer />
    </>
  );
}
