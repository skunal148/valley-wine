import Image from "next/image";
import { Button } from "./Button";
import { Container } from "./Container";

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

export function HeroSection({ kicker, headline, subhead, primaryCta, secondaryCta }: Props) {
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
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-sm border border-secondary px-4 py-1.5 text-label-caps uppercase text-secondary">
            {kicker}
          </span>
          <h1
            id="hero-headline"
            className="mt-8 font-display text-display-lg-mobile leading-[1.1] md:text-display-lg"
          >
            {headline}
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-body-lg text-on-surface-variant">{subhead}</p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Button href={primaryCta.href} variant="primary">
              {primaryCta.label}
            </Button>
            <Button href={secondaryCta.href} variant="ghost">
              {secondaryCta.label}
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
