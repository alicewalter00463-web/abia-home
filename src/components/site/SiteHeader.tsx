import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { useSession } from "@/lib/auth";
import { ArrowUpRight, Menu, X } from "lucide-react";

import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import { NAV_LINKS } from "./nav-links";

export function SiteHeader() {
  const session = useSession();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-500",
        scrolled
          ? "border-b border-border/70 bg-background/90 py-2.5 shadow-soft backdrop-blur-md"
          : "bg-transparent py-4",
      )}
    >
      <div className="container-page flex items-center justify-between gap-4">
        <a href="#top" aria-label="AbiaHome — back to top">
          <Logo tone={scrolled ? "dark" : "light"} showTagline />
        </a>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                scrolled
                  ? "text-charcoal hover:bg-secondary hover:text-forest"
                  : "text-on-dark/90 hover:bg-on-dark/10 hover:text-on-dark",
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/login"
            className={cn("px-2 text-sm font-semibold", scrolled ? "text-forest" : "text-on-dark")}
          >
            {session ? "My account" : "Sign in"}
          </Link>
          <Button
            asChild
            variant={scrolled ? "forest" : "gold"}
            size="pill"
            className="hidden sm:inline-flex"
          >
            <a href="#landlords">
              List a property <ArrowUpRight />
            </a>
          </Button>

          <Sheet>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Open menu"
                className={cn(
                  "grid size-11 place-items-center rounded-full border transition-colors lg:hidden",
                  scrolled
                    ? "border-border bg-card text-forest"
                    : "border-on-dark/30 bg-on-dark/10 text-on-dark backdrop-blur-sm",
                )}
              >
                <Menu className="size-5" />
              </button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="flex w-[88%] flex-col border-l-0 bg-background p-0 sm:max-w-sm [&>button]:hidden"
            >
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <SheetTitle asChild>
                  <span>
                    <Logo showTagline />
                  </span>
                </SheetTitle>
                <SheetClose
                  aria-label="Close menu"
                  className="grid size-10 place-items-center rounded-full bg-secondary text-forest"
                >
                  <X className="size-5" />
                </SheetClose>
              </div>

              <nav aria-label="Mobile" className="flex flex-1 flex-col px-3 py-4">
                {NAV_LINKS.map((link, i) => (
                  <SheetClose asChild key={link.href}>
                    <a
                      href={link.href}
                      className="group flex items-center justify-between rounded-xl px-3 py-4 font-display text-2xl text-charcoal transition-colors hover:bg-secondary"
                      style={{ animationDelay: `${i * 60}ms` }}
                    >
                      {link.label}
                      <ArrowUpRight className="size-5 text-gold transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  </SheetClose>
                ))}
              </nav>

              <div className="space-y-3 border-t border-border bg-weave p-5">
                <SheetClose asChild>
                  <Button asChild variant="forest" size="xl" className="w-full">
                    <a href="#featured">Find a property</a>
                  </Button>
                </SheetClose>
                <SheetClose asChild>
                  <Button asChild variant="outline-forest" size="xl" className="w-full">
                    <a href="#landlords">List a property</a>
                  </Button>
                </SheetClose>
                <p className="pt-1 text-center text-xs text-muted-foreground">
                  Serving Umuahia now · Aba coming next
                </p>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
