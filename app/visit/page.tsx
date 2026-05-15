import { TopNav } from "@/components/ui/TopNav";
import { Footer } from "@/components/ui/Footer";
import { Container } from "@/components/ui/Container";
import { GoogleMap } from "@/components/ui/GoogleMap";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { MotionStagger, MotionStaggerItem } from "@/components/ui/MotionStagger";
import { buildMetadata } from "@/lib/seo/metadata";
import store from "@/content/store.json";

export const metadata = buildMetadata({
  title: "Visit",
  description: `Visit Valley Wine & Spirits at ${store.addressLine1}, ${store.city}, ${store.state}.`,
  path: "/visit",
});

export default function VisitPage() {
  return (
    <>
      <TopNav />
      <main className="bg-surface py-section-sm text-on-surface md:py-section">
        <Container>
          <MotionStagger whileInView={false} stagger={0.12}>
            <MotionStaggerItem>
              <SectionHeading
                eyebrow="VISIT US"
                headline="Find us in Naugatuck."
                subhead="Walk in, talk to us. We'll point you toward something you'll remember."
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
      </main>
      <Footer />
    </>
  );
}
