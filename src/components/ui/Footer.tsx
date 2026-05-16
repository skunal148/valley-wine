import Link from "next/link";
import { Container } from "./Container";
import { StoreStatusPill } from "./StoreStatus.client";
import store from "@/content/store.json";

export function Footer() {
  return (
    <footer className="border-t border-outline-variant bg-surface py-section-sm md:py-section">
      <Container>
        <div className="grid gap-12 md:grid-cols-3">
          <div>
            <h3 className="font-display text-headline-sm text-on-surface">
              Valley Wine &amp; Spirits
            </h3>
            <p className="mt-4 text-body-md text-on-surface-variant">
              {store.addressLine1}
              <br />
              {store.city}, {store.state} {store.zip}
              <br />
              <a
                href={`tel:${store.phoneTel}`}
                className="text-secondary transition-colors duration-300 hover:text-tertiary"
              >
                {store.phone}
              </a>
            </p>
            <StoreStatusPill />
          </div>
          <div>
            <h4 className="text-label-caps uppercase text-secondary">Hours</h4>
            <dl className="mt-4 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-body-md">
              {store.hours.map((h) => (
                <div key={h.days} className="contents">
                  <dt className="text-on-surface">{h.days}</dt>
                  <dd className="text-on-surface-variant">
                    {h.open}–{h.close}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <nav aria-label="Footer">
            <h4 className="text-label-caps uppercase text-secondary">Browse</h4>
            <ul className="mt-4 space-y-2 text-body-md">
              <li>
                <Link
                  href="/collections"
                  className="text-on-surface-variant transition-colors duration-300 hover:text-secondary"
                >
                  Collections
                </Link>
              </li>
              <li>
                <Link
                  href="/heritage"
                  className="text-on-surface-variant transition-colors duration-300 hover:text-secondary"
                >
                  Heritage
                </Link>
              </li>
              <li>
                <Link
                  href="/visit"
                  className="text-on-surface-variant transition-colors duration-300 hover:text-secondary"
                >
                  Visit
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-on-surface-variant transition-colors duration-300 hover:text-secondary"
                >
                  Privacy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-on-surface-variant transition-colors duration-300 hover:text-secondary"
                >
                  Terms
                </Link>
              </li>
            </ul>
          </nav>
        </div>
        <p className="text-on-surface-variant/70 mt-12 text-label-caps uppercase">
          Please drink responsibly. We do not sell to anyone under 21.
        </p>
        <p className="mt-3 text-label-caps uppercase text-on-surface-variant/50">
          Product imagery via{" "}
          <a href="https://unsplash.com" className="hover:text-secondary">
            Unsplash
          </a>
          .
        </p>
      </Container>
    </footer>
  );
}
