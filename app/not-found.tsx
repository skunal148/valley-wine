import { Link } from "next-view-transitions";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="text-label-caps text-secondary">— page not found —</p>
        <h1 className="mt-2 font-display text-headline-md md:text-display-lg-mobile">
          Took a wrong turn.
        </h1>
        <Link
          href="/"
          className="mt-6 inline-block text-button-text uppercase text-secondary hover:text-tertiary"
        >
          Back to the cellar
        </Link>
      </div>
    </main>
  );
}
