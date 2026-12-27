import { Menu } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/shared/brand";
import { Icons } from "@/components/shared/icons";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { GITHUB_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import { MenuLinks } from "./MenuLinks";

const LINKS = [
  { href: "#platforms", label: "Apps" },
  { href: "#features", label: "Features" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];

export function Navbar() {
  const iconButton = buttonVariants({ variant: "ghost", size: "icon" });

  return (
    <header className="sticky top-0 z-40 bg-background">
      <div className="page flex h-[4.500rem] items-center gap-2">
        <Link href="/" aria-label="MockSocial home" className="rounded-lg">
          <Logo />
        </Link>
        <nav aria-label="Main" className="ml-6 hidden gap-1 md:flex">
          {LINKS.map(({ href, label }) => (
            <a key={href} href={href} className={buttonVariants({ variant: "ghost", size: "sm" })}>
              {label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label="MockSocial on GitHub" className={cn(iconButton, "max-sm:hidden")}>
            <Icons.GitHub />
          </a>
          <ThemeToggle />
          <Link href="/editor" className={cn(buttonVariants({ size: "md" }), "ml-2 max-sm:hidden")}>
            Open the editor
          </Link>
          <button type="button" aria-label="Menu" popoverTarget="site-menu" className={cn(iconButton, "md:hidden")}>
            <Menu />
          </button>
        </div>
      </div>
      <MenuLinks id="site-menu">
        {LINKS.map(({ href, label }) => (
          <a key={href} href={href} className="display block rounded-xl px-3 py-3 text-2xl hover:bg-secondary">
            {label}
          </a>
        ))}
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="display block rounded-xl px-3 py-3 text-2xl hover:bg-secondary">
          GitHub
        </a>
        <Link href="/editor" className={cn(buttonVariants({ size: "lg" }), "mt-3 w-full")}>
          Open the editor
        </Link>
      </MenuLinks>
    </header>
  );
}
