import { Container } from "./Container";
import { HeroContent } from "./HeroContent.client";
import { WhiskeyBottle3DMount } from "./WhiskeyBottle3DMount.client";

interface CTA {
  label: string;
  href: string;
}

interface Props {
  kicker: string;
  headline: string;
  subhead: string;
  primaryCta: CTA;
  secondaryCta: CTA;
}

export function HeroSection(props: Props) {
  return (
    <section
      className="relative flex min-h-[80vh] items-center overflow-hidden"
      aria-labelledby="hero-headline"
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,_var(--surface-container-low)_0%,_var(--surface)_75%)]"
      />
      <Container className="relative z-10">
        <div className="grid items-center gap-10 md:grid-cols-2 md:gap-12">
          <HeroContent {...props} align="left" />
          <div className="relative h-[60vh] min-h-[420px] w-full md:h-[70vh]">
            <WhiskeyBottle3DMount />
          </div>
        </div>
      </Container>
    </section>
  );
}
