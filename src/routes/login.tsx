import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState, type FormEvent } from "react";

import { FavouriteButton } from "@/components/site/FavouriteButton";
import { ListingCard, useListings } from "@/components/site/ListingCards";
import { MyReports } from "@/components/site/ReportReview";
import { ViewingList } from "@/components/site/Viewings";
import { IdUpload, Steps } from "@/components/site/Application";
import { SignUpForm } from "@/components/site/SignUpForm";
import { AuthSplit } from "@/components/site/AuthSplit";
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
  const [show, setShow] = useState(false);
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

  if (mode === "signup") {
    return (
      <AuthSplit title="Create account">
        <SignUpForm />
        <button type="button" className="text-sm font-semibold text-forest" onClick={() => change("signin")}>
          I already have an account
        </button>
      </AuthSplit>
    );
  }

  const title = { signin: "Sign in", signup: "Create account", forgot: "Reset password" }[mode];

  return (
    <AuthSplit title={title}>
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
              type={show ? "text" : "password"}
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
            By creating an account you accept our <Link to="/terms" className="underline">Terms of Use</Link> and <Link to="/privacy" className="underline">privacy notice</Link>.
          </p>
        )}
        {mode !== "forgot" && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
            Show password
          </label>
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
    </AuthSplit>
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

  const [tab, setTab] = useState<(typeof TABS)[number]>("Overview");

  return (
    <div className="min-h-screen bg-background md:flex">
      <aside className="bg-forest p-4 md:w-60 md:shrink-0">
        <p className="font-display text-xl font-semibold text-on-dark">My AbiaHome</p>
        <nav className="mt-4 flex flex-wrap gap-2 md:flex-col">
          {TABS.map((name) => (
            <button
              key={name}
              type="button"
              aria-current={tab === name ? "page" : undefined}
              onClick={() => setTab(name)}
              className={`rounded-xl px-4 py-2 text-left text-sm font-semibold ${tab === name ? "bg-card text-forest" : "text-on-dark"}`}
            >
              {name}
            </button>
          ))}
        </nav>
        <div className="mt-4 flex gap-4 text-sm text-on-dark underline md:flex-col">
          <Link to="/">Browse properties</Link>
          {isAdmin && <Link to="/admin">Admin page</Link>}
          <Link to="/my-listings">My properties</Link>
        </div>
      </aside>
      <main className="w-full max-w-3xl space-y-4 p-5 pb-24">
        <h1 className="font-display text-3xl font-semibold">{tab}</h1>
        <p className="break-all text-sm">Signed in as {email}</p>
        {message && <p role="status" className="text-sm">{message}</p>}
        {tab === "Overview" && (
          <>
            {requests
              .filter((r) => r.status === "pending" && (r.role === "agent" || r.role === "landlord"))
              .map((r) => <Steps key={r.id} role={r.role as "agent" | "landlord"} />)}
            {requests.some((r) => r.status === "pending") && <IdUpload userId={userId} />}
            <h2 className="font-display text-xl font-semibold">List property as</h2>
            <div className="flex gap-2">
              {ROLES.map((role) => (
                <Button key={role} variant="outline-forest" className="flex-1 capitalize" onClick={() => request(role)}>
                  {role}
                </Button>
              ))}
            </div>
            <ul className="space-y-2 text-sm">
              {requests.map((r) => (
                <li key={r.id} className="rounded-xl border border-border bg-card p-3">
                  <span className="font-semibold capitalize">{r.role}</span>: {r.status}
                  {r.reason ? ` (${r.reason})` : ""}
                </li>
              ))}
            </ul>
          </>
        )}
        {tab === "Saved" && <Saved />}
        {tab === "Complaints" && <MyReports userId={userId} />}
        {tab === "Viewings" && (
          <>
            <h2 className="font-display text-xl font-semibold">Requests for your properties</h2>
            <ViewingList userId={userId} agent />
            <h2 className="font-display text-xl font-semibold">Requests you sent</h2>
            <ViewingList userId={userId} />
          </>
        )}
        {tab === "Settings" && <Settings userId={userId} />}
      </main>
    </div>
  );
}

const TABS = ["Overview", "Saved", "Viewings", "Complaints", "Settings"] as const;

function Saved() {
  const { items, error } = useListings({ status: "approved" });
  const [ids, setIds] = useState<string[]>();

  const load = useCallback(async () => {
    const { data } = await supabase.from("favourites").select("listing_id");
    setIds(data?.map((f) => f.listing_id) ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const saved = items.filter((i) => ids?.includes(i.id));

  return (
    <>
      {error && <p role="alert">Saved properties could not be loaded.</p>}
      {ids && saved.length === 0 && <p>No saved properties that are still available.</p>}
      {saved.map((item) => (
        <ListingCard key={item.id} item={item}>
          <FavouriteButton listingId={item.id} onChange={load} />
        </ListingCard>
      ))}
    </>
  );
}

function Settings({ userId }: { userId: string }) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    supabase
      .from("profiles")
      .select("display_name")
      .eq("id", userId)
      .single()
      .then(({ data }) => setName(data?.display_name ?? ""));
  }, [userId]);

  async function save(event: FormEvent) {
    event.preventDefault();
    const { error } = await supabase.from("profiles").update({ display_name: name.trim() }).eq("id", userId);
    setMessage(error ? "Could not save. Please try again." : "Saved.");
  }

  return (
    <>
      <form onSubmit={save} className="space-y-3">
        <label className="block text-sm font-semibold">
          Full name
          <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <Button type="submit" variant="forest" className="w-full">Save name</Button>
      </form>
      {message && <p role="status" className="text-sm">{message}</p>}
      <Button asChild variant="outline-forest" className="w-full">
        <Link to="/reset-password">Change password</Link>
      </Button>
      <Button variant="outline-forest" className="w-full" onClick={() => supabase.auth.signOut()}>
        Sign out
      </Button>
    </>
  );
}
