import { TopNav } from "@/components/ui/TopNav";
import { Footer } from "@/components/ui/Footer";
import { Container } from "@/components/ui/Container";
import { MotionStagger, MotionStaggerItem } from "@/components/ui/MotionStagger";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Heritage",
  description: "A neighborhood cellar in Naugatuck. Thirty bottles, each chosen with intention.",
  path: "/heritage",
});

export default function HeritagePage() {
  return (
    <>
      <TopNav />
      <main className="bg-surface py-section-sm text-on-surface md:py-section">
        <Container>
          <MotionStagger whileInView={false} stagger={0.1}>
            <MotionStaggerItem>
              <article className="mx-auto max-w-prose">
                <p className="text-label-caps uppercase text-secondary">OUR STORY</p>
                <h1 className="mt-3 font-display text-headline-md md:text-display-lg-mobile">
                  A small cellar in Naugatuck.
                </h1>
              </article>
            </MotionStaggerItem>
            <MotionStaggerItem>
              <article className="mx-auto max-w-prose">
                <div className="mt-10 space-y-6 text-body-lg text-on-surface-variant">
                  <p>
                    We don&rsquo;t carry everything. We carry what we like. About thirty bottles at a
                    time &mdash; wine, spirits, a little beer &mdash; chosen the way you&rsquo;d choose
                    dinner for a friend.
                  </p>
                  <p>
                    Come in and we&rsquo;ll talk. Tell us what you&rsquo;re cooking, where you&rsquo;re
                    going, who you&rsquo;re meeting. We&rsquo;ll find you something.
                  </p>
                  <p>
                    The shop is on N Main Street. We&rsquo;ve been here a while. We&rsquo;d like to be
                    here longer.
                  </p>
                </div>
              </article>
            </MotionStaggerItem>
          </MotionStagger>
        </Container>
      </main>
      <Footer />
    </>
  );
}
