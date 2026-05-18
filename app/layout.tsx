import "./global.css";
import type { ReactNode } from "react";
import { Libre_Caslon_Text, Hanken_Grotesk } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/react";
import { AgeGate } from "@/components/ui/AgeGate";
import { CustomCursor } from "@/components/ui/CustomCursor.client";
import { IntroLoaderDismiss } from "@/components/ui/IntroVideo.client";
import { PageTransition } from "@/components/ui/PageTransition.client";

// Inline check that runs before any React content paints. If the visitor
// has already seen the intro this session, we mark <html> so the
// CSS-driven loader is hidden before the first frame ships.
const introInitScript = `try{if(sessionStorage.getItem('vws_intro_played'))document.documentElement.classList.add('intro-played')}catch(e){}`;
import { buildMetadata } from "@/lib/seo/metadata";

const display = Libre_Caslon_Text({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});
const body = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

export const metadata = buildMetadata({});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${display.variable} ${body.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-surface font-sans text-on-surface antialiased">
        <Script id="intro-init" strategy="beforeInteractive">
          {introInitScript}
        </Script>
        {/* Server-rendered loader: paints on the first frame, above
            everything. IntroLoaderDismiss fades it out after the hold.
            The Sketchfab iframe runs an external wine-pour animation —
            it's a third-party embed so it carries Sketchfab branding,
            ~2s of cold-load latency, and an outbound network request. */}
        <div id="intro-loader" aria-hidden>
          {/*
          <div className="relative aspect-video w-full max-w-[min(80vw,calc(80vh*16/9))] overflow-hidden">
            <iframe
              title="Wine Pouring Animation"
              src="https://sketchfab.com/models/c175e231e7724eedab96b7b8443ecfcd/embed?autostart=1&autospin=0&ui_controls=0&ui_infos=0&ui_inspector=0&ui_help=0&ui_ar=0&ui_settings=0&ui_stop=0&ui_watermark_link=0&ui_animations=0&preload=1&transparent=1"
              allow="autoplay; fullscreen; xr-spatial-tracking"
              className="h-full w-full border-0"
            />
          </div>
          */}
          <p className="mt-8 text-label-caps uppercase text-secondary [letter-spacing:0.5em]">
            Valley Wine &amp; Spirits
          </p>
        </div>
        <PageTransition>{children}</PageTransition>
        <AgeGate />
        <CustomCursor />
        <IntroLoaderDismiss />
        <Analytics />
      </body>
    </html>
  );
}
