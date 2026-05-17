import "./global.css";
import type { ReactNode } from "react";
import { Libre_Caslon_Text, Hanken_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { AgeGate } from "@/components/ui/AgeGate";
import { CustomCursor } from "@/components/ui/CustomCursor.client";
import { IntroVideo } from "@/components/ui/IntroVideo.client";
import { PageTransition } from "@/components/ui/PageTransition.client";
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
    <html lang="en" className={`dark ${display.variable} ${body.variable}`}>
      <body className="bg-surface font-sans text-on-surface antialiased">
        <PageTransition>{children}</PageTransition>
        <AgeGate />
        <CustomCursor />
        <IntroVideo />
        <Analytics />
      </body>
    </html>
  );
}
