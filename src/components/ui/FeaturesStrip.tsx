interface Feature {
  glyph: string;
  title: string;
  body: string;
}

const FEATURES: Feature[] = [
  {
    glyph: "◆",
    title: "We taste before we shelve",
    body: "If we wouldn't pour it for our own table, it's not on ours.",
  },
  {
    glyph: "◇",
    title: "Hand-picked from the road",
    body: "Our buyers travel for the bottles you won't see in a chain store.",
  },
  {
    glyph: "✦",
    title: "Tell us about dinner",
    body: "Walk in and describe the meal — we'll find the right pairing.",
  },
  {
    glyph: "✺",
    title: "Curbside at the counter",
    body: "Reserve online, pull up, we'll bring it out.",
  },
];

/**
 * Four-up "why us" strip below the hero. Pure typography + a single glyph
 * per card so it ports cleanly into any palette and adds zero asset
 * weight. Dividers between cells lean on the existing outline-variant.
 */
export function FeaturesStrip() {
  return (
    <section
      aria-label="What sets us apart"
      className="border-y border-outline-variant bg-surface-container-low"
    >
      <div className="grid grid-cols-1 divide-y divide-outline-variant md:grid-cols-4 md:divide-x md:divide-y-0">
        {FEATURES.map((f) => (
          <article key={f.title} className="flex flex-col gap-3 p-8 md:p-10">
            <span aria-hidden className="font-display text-headline-md text-secondary">
              {f.glyph}
            </span>
            <h3 className="font-display text-headline-sm text-on-surface">{f.title}</h3>
            <p className="text-body-md text-on-surface-variant">{f.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
