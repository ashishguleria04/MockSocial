import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { GITHUB_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Pricing() {
  return (
    <section id="pricing" className="page py-16 lg:py-20">
      <div className="bubble-me bg-primary px-7 py-14 text-primary-foreground [--bubble:2.500rem] sm:px-14 sm:py-20 sm:[--bubble:5rem]">
        <h2 className="display text-[clamp(3rem,10.400vw,9.250rem)]">It&rsquo;s free. All&nbsp;of&nbsp;it.</h2>
        <p className="mt-6 max-w-xl text-lg font-medium leading-relaxed sm:text-xl sm:leading-relaxed">
          Every app, every export size and the AI writer, with no account and no paid plan. The code is open source under the
          MIT license.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/editor" className={cn(buttonVariants({ size: "lg" }), "bg-primary-foreground text-white hover:bg-primary-foreground/85 hover:brightness-100")}>
            Open the editor <ArrowRight />
          </Link>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "bg-primary-foreground/12 text-primary-foreground hover:bg-primary-foreground/20 dark:hover:bg-primary-foreground/20")}
          >
            View the code
          </a>
        </div>
      </div>
    </section>
  );
}
