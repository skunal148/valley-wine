import { Container } from "./Container";
import { HeroContent } from "./HeroContent.client";
import { HeroVideoBackdrop } from "./HeroVideoBackdrop.client";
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
      className="relative flex min-h-[calc(100vh-4rem)] items-center overflow-hidden pt-16"
      aria-labelledby="hero-headline"
    >
      <HeroVideoBackdrop />
      <div
        aria-hidden
        className="absolute inset-0 bg-surface/40"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,_transparent_0%,_var(--surface)_85%)]"
      />
      <Container className="relative z-10">
        <div className="grid items-center gap-10 md:grid-cols-2 md:gap-12">
          <HeroContent {...props} align="left" />
          <div className="relative mx-auto aspect-[4/5] w-full max-h-[min(70vh,640px)] max-w-[clamp(320px,40vw,520px)]">
            <WhiskeyBottle3DMount />
          </div>
        </div>
      </Container>
    </section>
  );
}
