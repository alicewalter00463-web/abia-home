import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState, type FormEvent } from "react";

import { AuthShell, inputClass } from "@/components/site/AuthShell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { useIsAdmin, useSession } from "@/lib/auth";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in | AbiaHome" }] }),
  component: LoginPage,
});

type Mode = "signin" | "signup" | "forgot";
const pageUrl = (page: string) => window.location.origin + import.meta.env.BASE_URL + page;

function LoginPage() {
  const session = useSession();
  if (session === undefined) return <AuthShell title="Loading…">{null}</AuthShell>;
  return session ? <Account userId={session.user.id} email={session.user.email} /> : <SignIn />;
}

function SignIn() {
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage(error.message);
    } else if (mode === "signup") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name.trim() }, emailRedirectTo: pageUrl("login") },
      });
      setMessage(error ? error.message : "Check your email to confirm your account.");
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: pageUrl("reset-password"),
      });
      setMessage(
        error ? error.message : "If that account exists, a reset link has been emailed to it.",
      );
    }
    setBusy(false);
  }

  function change(next: Mode) {
    setMode(next);
    setMessage("");
  }

  const title = { signin: "Sign in", signup: "Create account", forgot: "Reset password" }[mode];

  return (
    <AuthShell title={title}>
      <form onSubmit={submit} className="space-y-4">
        {mode === "signup" && (
          <label className="block text-sm font-semibold">
            Full name
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
          </label>
        )}
        <label className="block text-sm font-semibold">
          Email
          <input className={inputClass} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </label>
        {mode !== "forgot" && (
          <label className="block text-sm font-semibold">
            Password
            <input
              className={inputClass}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              minLength={mode === "signup" ? 8 : undefined}
              required
            />
          </label>
        )}
        {mode === "signup" && (
          <p className="text-sm">
            By creating an account you accept our <Link to="/privacy" className="underline">privacy notice</Link>.
          </p>
        )}
        <Button type="submit" variant="forest" size="xl" className="w-full" disabled={busy}>
          {busy ? "Please wait…" : title}
        </Button>
      </form>
      {message && <p role="status" className="text-sm">{message}</p>}
      <div className="flex flex-col items-start gap-3 text-sm font-semibold text-forest">
        {mode !== "signin" && <button type="button" onClick={() => change("signin")}>I already have an account</button>}
        {mode !== "signup" && <button type="button" onClick={() => change("signup")}>Create an account</button>}
        {mode === "signin" && <button type="button" onClick={() => change("forgot")}>Forgot password?</button>}
      </div>
    </AuthShell>
  );
}

const ROLES = ["landlord", "agent", "seller"] as const;
type RequestRow = Database["public"]["Tables"]["role_requests"]["Row"];

function Account({ userId, email }: { userId: string; email: string | undefined }) {
  const isAdmin = useIsAdmin(userId);
  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("role_requests")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) setMessage(error.message);
    else setRequests(data);
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function request(role: (typeof ROLES)[number]) {
    const { error } = await supabase.rpc("request_marketplace_role", { _role: role });
    setMessage(error ? error.message : "Saved. An admin reviews new requests.");
    await load();
  }

  return (
    <AuthShell title="Your account">
      <p className="text-sm">Signed in as {email}</p>
      {isAdmin && (
        <Button asChild variant="forest" size="xl" className="w-full">
          <Link to="/admin">Open admin page</Link>
        </Button>
      )}
      <Button asChild variant="outline-forest" className="w-full">
        <Link to="/my-listings">My properties</Link>
      </Button>
      <h2 className="font-display text-xl font-semibold">List property as</h2>
      <div className="flex gap-2">
        {ROLES.map((role) => (
          <Button key={role} variant="outline-forest" className="flex-1 capitalize" onClick={() => request(role)}>
            {role}
          </Button>
        ))}
      </div>
      {message && <p role="status" className="text-sm">{message}</p>}
      <ul className="space-y-2 text-sm">
        {requests.map((r) => (
          <li key={r.id} className="rounded-xl border border-border bg-card p-3">
            <span className="font-semibold capitalize">{r.role}</span>: {r.status}
            {r.reason ? ` (${r.reason})` : ""}
          </li>
        ))}
      </ul>
      <Button variant="outline-forest" className="w-full" onClick={() => supabase.auth.signOut()}>
        Sign out
      </Button>
    </AuthShell>
  );
}
