import { TopNav } from "@/components/ui/TopNav";
import { Footer } from "@/components/ui/Footer";
import { Container } from "@/components/ui/Container";
import { MotionStagger, MotionStaggerItem } from "@/components/ui/MotionStagger";
import { buildMetadata } from "@/lib/seo/metadata";
import store from "@/content/store.json";

export const metadata = buildMetadata({ title: "Privacy", path: "/privacy" });

export default function PrivacyPage() {
  return (
    <>
      <TopNav />
      <main className="bg-surface py-section-sm text-on-surface md:py-section">
        <Container>
          <MotionStagger whileInView={false} stagger={0.1}>
            <MotionStaggerItem>
              <article className="mx-auto max-w-prose">
                <h1 className="font-display text-headline-md text-on-surface md:text-display-lg-mobile">
                  Privacy
                </h1>
              </article>
            </MotionStaggerItem>
            <MotionStaggerItem>
              <article className="mx-auto max-w-prose space-y-6 text-body-lg text-on-surface-variant">
                <p>
                  We collect only the information you give us &mdash; your name, email, and phone when
                  you reserve a bottle. We use it to confirm your reservation. We don&rsquo;t sell it.
                </p>
                <h2 className="font-display text-headline-sm text-on-surface">What we keep</h2>
                <p>
                  Reservation details are retained for ninety days after pickup or cancellation, then
                  anonymized. Site analytics (page views, Web Vitals) are collected anonymously through
                  Vercel.
                </p>
                <h2 className="font-display text-headline-sm text-on-surface">Cookies</h2>
                <p>
                  We set a single cookie when you confirm you&rsquo;re 21+, so we don&rsquo;t ask again
                  for thirty days. That&rsquo;s it.
                </p>
                <h2 className="font-display text-headline-sm text-on-surface">Reach us</h2>
                <p>
                  Questions? Call the shop at{" "}
                  <a
                    href={`tel:${store.phoneTel}`}
                    className="text-secondary transition-colors duration-300 hover:text-tertiary"
                  >
                    {store.phone}
                  </a>{" "}
                  or stop in. We&rsquo;d rather talk than email.
                </p>
              </article>
            </MotionStaggerItem>
          </MotionStagger>
        </Container>
      </main>
      <Footer />
    </>
  );
}
