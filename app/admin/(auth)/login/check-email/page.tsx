import { buildMetadata } from "@/lib/seo/metadata";
import { Container } from "@/components/ui/Container";
import { Link } from "next-view-transitions";

export const metadata = buildMetadata({
  title: "Check your inbox",
  path: "/admin/login/check-email",
});

export default function CheckEmailPage() {
  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <header className="border-b border-outline-variant py-5">
        <Container>
          <Link href="/" className="font-display text-headline-sm leading-none text-on-surface">
            Valley Wine &amp; Spirits
          </Link>
        </Container>
      </header>
      <main className="grid min-h-[calc(100vh-5rem)] place-items-center px-6 py-12">
        <div className="max-w-md text-center">
          <p className="text-label-caps uppercase text-secondary">— check your inbox —</p>
          <h1 className="mt-3 font-display text-headline-md md:text-display-lg-mobile">
            A link is on its way.
          </h1>
          <p className="mt-4 text-body-md text-on-surface-variant">
            Click the link within 15 minutes. You can close this tab.
          </p>
        </div>
      </main>
    </div>
  );
}
