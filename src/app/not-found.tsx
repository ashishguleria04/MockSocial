import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/shared/brand";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found | MockSocial" };

export default function NotFound() {
  return (
    <main className="page flex min-h-dvh flex-col py-6">
      <Link href="/" className="w-fit rounded-lg"><Logo /></Link>
      <div className="m-auto grid w-full max-w-lg gap-2 py-16 text-lg">
        <h1 className="bubble-me display ml-auto bg-primary px-7 py-5 text-4xl text-primary-foreground [--bubble:2rem]">where is this page</h1>
        <p className="bubble-them mr-auto mt-3 bg-secondary px-5 py-3 [--bubble:1.500rem]">it isn&rsquo;t here</p>
        <p className="bubble-them mr-auto bg-secondary px-5 py-3 [--bubble:1.500rem]">the link may be old, or have a typo</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className={buttonVariants({ size: "lg" })}>Go home</Link>
          <Link href="/editor" className={buttonVariants({ variant: "secondary", size: "lg" })}>Open the editor</Link>
        </div>
      </div>
    </main>
  );
}
