import { Link } from "@tanstack/react-router";
import { BadgeCheck, Flag, Lock, ReceiptText } from "lucide-react";
import type { ReactNode } from "react";

import heroImage from "@/assets/hero-residence.jpg";

const POINTS = [
  [BadgeCheck, "Listings reviewed before they appear"],
  [ReceiptText, "Fees shown before you inspect"],
  [Flag, "Report anything suspicious"],
] as const;

export function AuthSplit({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background md:grid md:grid-cols-2">
      <aside className="relative flex min-h-72 flex-col justify-end overflow-hidden p-6 md:p-12">
        <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-black/10" />
        <div className="relative space-y-3 text-white">
          <p className="text-sm font-semibold uppercase tracking-widest">AbiaHome · Umuahia</p>
          <p className="font-display text-4xl font-semibold">Find. Verify. Move in.</p>
          <ul className="space-y-2 text-sm">
            {POINTS.map(([Icon, text]) => (
              <li key={text} className="flex items-center gap-2">
                <Icon className="h-5 w-5" /> {text}
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <main className="flex items-center justify-center p-4 pb-24">
        <div className="w-full max-w-md space-y-5 rounded-3xl border border-border bg-card p-6 shadow-xl">
          <Link to="/" className="text-sm font-semibold text-forest underline">Back to home</Link>
          <p className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
            <Lock className="h-4 w-4" /> Secure account access
          </p>
          <h1 className="font-display text-3xl font-semibold">{title}</h1>
          {children}
          <p className="rounded-xl bg-secondary p-3 text-sm">We will never ask for your BVN or bank PIN to sign in.</p>
        </div>
      </main>
    </div>
  );
}
