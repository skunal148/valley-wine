import type { Metadata } from "next";

const SITE = {
  name: "Valley Wine & Spirits",
  url: "https://valleywineandspirits.com",
  description:
    "A neighborhood cellar in Naugatuck. Thirty bottles, each chosen with intention.",
};

export function buildMetadata(input: {
  title?: string;
  description?: string;
  path?: string;
  ogImage?: string;
}): Metadata {
  const title = input.title ? `${input.title} · ${SITE.name}` : SITE.name;
  const description = input.description ?? SITE.description;
  const url = `${SITE.url}${input.path ?? ""}`;
  const image = input.ogImage ?? "/og/landing.jpg";
  return {
    metadataBase: new URL(SITE.url),
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    robots: { index: true, follow: true },
  };
}

export const SITE_CONST = SITE;
