import Link from "next/link";
import { Logo } from "@/components/shared/brand";
import { GITHUB_URL } from "@/lib/site";

const LINKS = [
  { href: `${GITHUB_URL}`, label: "GitHub" },
  { href: `${GITHUB_URL}/issues`, label: "Report a problem" },
  { href: `${GITHUB_URL}/blob/main/CONTRIBUTING.md`, label: "Contribute" },
  { href: `${GITHUB_URL}/blob/main/LICENSE`, label: "MIT license" },
];

export function Footer() {
  return (
    <footer className="border-t">
      <div className="page flex flex-col gap-8 py-10 md:flex-row md:items-start md:justify-between">
        <div className="max-w-md">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            MockSocial is not affiliated with any of the apps it draws. Their names and logos belong to their owners.
          </p>
        </div>
        <nav aria-label="Footer" className="-mx-2 flex flex-wrap text-sm font-medium">
          <Link href="/editor" className="rounded-lg p-2 hover:underline">Editor</Link>
          {LINKS.map(({ href, label }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="rounded-lg p-2 hover:underline">
              {label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
