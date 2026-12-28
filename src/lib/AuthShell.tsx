import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export const inputClass =
  "h-12 w-full rounded-xl border border-border bg-card px-3 text-base outline-none focus:border-forest";

export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md space-y-5 px-5 py-10">
      <Link to="/" className="text-sm font-semibold text-forest underline">
        Back to AbiaHome
      </Link>
      <h1 className="font-display text-3xl font-semibold">{title}</h1>
      {children}
    </main>
  );
}
