import { TopNav } from "@/components/ui/TopNav";
import { Footer } from "@/components/ui/Footer";
import { Container } from "@/components/ui/Container";
import { HeritageStory } from "@/components/ui/HeritageStory.client";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Heritage",
  description: "A neighborhood cellar in Naugatuck. Thirty bottles, each chosen with intention.",
  path: "/heritage",
});

export default function HeritagePage() {
  return (
    <>
      <TopNav />
      <main className="bg-surface text-on-surface">
        <Container>
          <HeritageStory />
        </Container>
      </main>
      <Footer />
    </>
  );
}
