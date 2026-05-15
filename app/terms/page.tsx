import { TopNav } from "@/components/ui/TopNav";
import { Footer } from "@/components/ui/Footer";
import { Container } from "@/components/ui/Container";
import { MotionStagger, MotionStaggerItem } from "@/components/ui/MotionStagger";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({ title: "Terms", path: "/terms" });

export default function TermsPage() {
  return (
    <>
      <TopNav />
      <main className="bg-surface py-section-sm text-on-surface md:py-section">
        <Container>
          <MotionStagger whileInView={false} stagger={0.1}>
            <MotionStaggerItem>
              <article className="mx-auto max-w-prose">
                <h1 className="font-display text-headline-md text-on-surface md:text-display-lg-mobile">
                  Terms
                </h1>
              </article>
            </MotionStaggerItem>
            <MotionStaggerItem>
              <article className="mx-auto max-w-prose space-y-6 text-body-lg text-on-surface-variant">
                <p>
                  You must be 21 or older to use this site. Reservations are a request to hold a bottle
                  for you to pick up in store. They are not a sale. Payment happens at the register, in
                  person, with valid ID at hand.
                </p>
                <p>
                  We reserve the right to cancel a reservation, refuse a sale, or limit quantities at
                  our discretion. Connecticut law applies.
                </p>
                <p>Please drink responsibly. We do not sell to anyone under 21.</p>
              </article>
            </MotionStaggerItem>
          </MotionStagger>
        </Container>
      </main>
      <Footer />
    </>
  );
}
