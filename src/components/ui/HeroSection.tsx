import Image from "next/image";
import { Container } from "./Container";
import { HeroContent } from "./HeroContent.client";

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
      className="relative flex min-h-[60vh] items-center overflow-hidden md:min-h-[80vh]"
      aria-labelledby="hero-headline"
    >
      {/* Fallback gradient (below the image) */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--surface-container-low)_0%,_var(--surface)_70%)]"
      />
      {/* Photographic backdrop */}
      <Image
        src="/hero/whiskey-hero.webp"
        alt=""
        aria-hidden
        fill
        priority
        sizes="100vw"
        className="absolute inset-0 object-cover opacity-70"
      />
      {/* Darkening overlay to keep the headline legible */}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-surface/40 via-surface/30 to-surface"
      />
      <Container className="relative z-10">
        <HeroContent {...props} />
      </Container>
    </section>
  );
}
