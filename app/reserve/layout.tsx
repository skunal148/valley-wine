import type { ReactNode } from "react";
import { Link } from "next-view-transitions";
import { Container } from "@/components/ui/Container";

export default function ReserveLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <header className="border-b border-outline-variant py-5">
        <Container>
          <Link href="/" className="font-display text-headline-sm leading-none text-on-surface">
            Valley Wine &amp; Spirits
          </Link>
        </Container>
      </header>
      <main className="py-section-sm md:py-section">
        <Container>{children}</Container>
      </main>
    </div>
  );
}
