import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({ path: "/" });

export default function Page() {
  return (
    <main className="grid min-h-screen place-items-center px-6">
      <h1 className="font-display text-display-lg-mobile md:text-display-lg">
        Valley Wine &amp; Spirits
      </h1>
    </main>
  );
}
