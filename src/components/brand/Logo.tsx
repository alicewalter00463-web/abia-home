import { cn } from "@/lib/utils";

type LogoProps = {
  tone?: "light" | "dark";
  showTagline?: boolean;
  className?: string;
};

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={cn("size-9 shrink-0", className)}>
      <rect width="40" height="40" rx="11" className="fill-forest" />
      <path
        d="M9 20.5 20 11l11 9.5"
        fill="none"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-gold"
      />
      <path d="M13.5 19.5V29h13v-9.5" fill="none" strokeWidth="2.2" className="stroke-on-dark" />
      <rect x="17.8" y="22.5" width="4.4" height="6.5" rx="2.2" className="fill-terracotta" />
    </svg>
  );
}

export function Logo({ tone = "dark", showTagline = false, className }: LogoProps) {
  const light = tone === "light";
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[1.35rem] font-semibold tracking-tight",
            light ? "text-on-dark" : "text-forest",
          )}
        >
          Abia<span className={light ? "text-gold" : "text-terracotta"}>Home</span>
        </span>
        {showTagline && (
          <span
            className={cn(
              "mt-1 text-[0.58rem] font-bold tracking-[0.28em]",
              light ? "text-on-dark-muted" : "text-muted-foreground",
            )}
          >
            FIND. VERIFY. MOVE IN.
          </span>
        )}
      </span>
    </span>
  );
}
