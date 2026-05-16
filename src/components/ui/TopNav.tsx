import Link from "next/link";
import { Container } from "./Container";
import { MobileMenu } from "./MobileMenu.client";

const NAV_LINKS: { label: string; href: string }[] = [
  { label: "Collections", href: "/collections" },
  { label: "Heritage", href: "/heritage" },
];

export function TopNav() {
  return (
    <header className="border-secondary/20 bg-surface/60 fixed inset-x-0 top-0 z-50 border-b backdrop-blur-md">
      <Container>
        <div className="flex h-16 items-center justify-between">
          <Link
            href="/"
            className="font-display text-headline-sm leading-none text-on-surface transition-colors duration-300 hover:text-secondary"
          >
            Valley Wine &amp; Spirits
          </Link>
          <nav aria-label="Main" className="hidden gap-8 md:flex">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="relative text-label-caps uppercase text-on-surface-variant transition-colors duration-300 hover:text-secondary after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-secondary after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="hidden items-center gap-4 md:flex">
            <Link
              href="/admin"
              className="text-on-surface-variant transition-[color,transform] duration-300 ease-out hover:scale-110 hover:text-secondary active:scale-95"
              aria-label="Admin sign-in"
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.5 20.25a7.5 7.5 0 0115 0v.75H4.5v-.75z"
                />
              </svg>
            </Link>
            <Link
              href="/reserve"
              className="text-on-surface-variant transition-[color,transform] duration-300 ease-out hover:scale-110 hover:text-secondary active:scale-95"
              aria-label="Your collection"
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5M3.75 6.75h16.5M5.25 6.75l1.5 13.5h10.5l1.5-13.5"
                />
              </svg>
            </Link>
          </div>
          <MobileMenu links={NAV_LINKS} />
        </div>
      </Container>
    </header>
  );
}
