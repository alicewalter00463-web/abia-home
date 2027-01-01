import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, Flag, Home, ShieldCheck, UserPlus, Users } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { AuthShell, inputClass } from "@/components/site/AuthShell";
import { ListingReview } from "@/components/site/ListingReview";
import { ReportReview } from "@/components/site/ReportReview";
import { IdentityPanel } from "@/components/site/IdentityPanel";
import { HistoryPanel } from "@/components/site/HistoryPanel";
import { deleteId, IdView } from "@/components/site/Application";
import { AdminList } from "@/components/site/AdminList";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { useIsAdmin, useSession } from "@/lib/auth";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin | AbiaHome" }] }),
  component: AdminPage,
});

function AdminPage() {
  const session = useSession();
  const isAdmin = useIsAdmin(session?.user.id);

  if (session === undefined || (session && isAdmin === undefined)) {
    return <AuthShell title="Loading…">{null}</AuthShell>;
  }
  if (!session || !isAdmin) {
    return (
      <AuthShell title="Admins only">
        <p>Sign in with an administrator account to continue.</p>
        <Button asChild variant="forest" size="xl" className="w-full">
          <Link to="/login">Go to sign in</Link>
        </Button>
      </AuthShell>
    );
  }
  return <Dashboard />;
}

const TABS = ["Overview", "Requests", "Properties", "Reports", "History", "Identity", "Admins"] as const;
type Tab = (typeof TABS)[number];

function Dashboard() {
  const [tab, setTab] = useState<Tab>("Overview");

  return (
    <div className="min-h-screen bg-background md:flex">
      <aside className="bg-forest p-4 md:w-60 md:shrink-0">
        <p className="font-display text-xl font-semibold text-on-dark">AbiaHome Admin</p>
        <nav className="mt-4 flex flex-wrap gap-2 md:flex-col">
          {TABS.map((name) => (
            <button
              key={name}
              type="button"
              aria-current={tab === name ? "page" : undefined}
              onClick={() => setTab(name)}
              className={`shrink-0 rounded-xl px-4 py-2 text-left text-sm font-semibold ${tab === name ? "bg-card text-forest" : "text-on-dark"}`}
            >
              {name}
            </button>
          ))}
        </nav>
        <div className="mt-4 flex gap-4 text-sm text-on-dark underline md:flex-col">
          <Link to="/">View site</Link>
          <Link to="/login">My account</Link>
        </div>
      </aside>
      <main className="w-full max-w-3xl space-y-4 p-5">
        {tab === "Overview" && <Overview onOpen={setTab} />}
        {tab === "Requests" && <Requests />}
        {tab === "Properties" && <ListingReview />}
        {tab === "Reports" && <ReportReview />}
        {tab === "History" && <HistoryPanel />}
        {tab === "Identity" && <IdentityPanel />}
        {tab === "Admins" && <AdminList />}
      </main>
    </div>
  );
}

const count = { count: "exact", head: true } as const;

const ICONS = [UserPlus, Building2, Flag, Home, Users, ShieldCheck];

function Overview({ onOpen }: { onOpen: (tab: Tab) => void }) {
  const [totals, setTotals] = useState<(number | null)[]>();

  useEffect(() => {
    Promise.all([
      supabase.from("role_requests").select("*", count).eq("status", "pending"),
      supabase.from("listings").select("*", count).eq("status", "pending"),
      supabase.from("listing_reports").select("*", count).in("status", ["received", "investigating", "escalated"]),
      supabase.from("listings").select("*", count).eq("status", "approved"),
      supabase.from("profiles").select("*", count),
      supabase.from("user_roles").select("*", count).eq("role", "admin"),
    ]).then((results) => setTotals(results.map((r) => (r.error ? null : r.count))));
  }, []);

  const cards: [string, Tab | null][] = [
    ["Access requests waiting", "Requests"],
    ["Properties waiting", "Properties"],
    ["Open reports", "Reports"],
    ["Live properties", null],
    ["Users", null],
    ["Admins", "Admins"],
  ];

  return (
    <>
      <h1 className="font-display text-3xl font-semibold">Platform overview</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {cards.map(([label, target], i) => {
          const Icon = ICONS[i]!;
          return (
          <button
            key={label}
            type="button"
            disabled={!target}
            onClick={() => target && onOpen(target)}
            className="rounded-2xl border border-border border-t-4 border-t-terracotta bg-card p-4 text-left shadow-md"
          >
            <Icon className="mb-2 h-7 w-7 text-terracotta" />
            <span className="block text-3xl font-bold text-forest">{totals ? (totals[i] ?? "–") : "…"}</span>
            <span className="block text-sm">{label}</span>
          </button>
          );
        })}
      </div>
    </>
  );
}

type Pending = Database["public"]["Tables"]["role_requests"]["Row"] & { name: string };

function Requests() {
  const [items, setItems] = useState<Pending[]>();
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("role_requests")
      .select("*")
      .eq("status", "pending")
      .order("created_at");
    if (error) return setMessage(error.message);
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, display_name")
      .in("id", data.map((r) => r.user_id));
    const names = new Map(profiles?.map((p) => [p.id, p.display_name]));
    return setItems(data.map((r) => ({ ...r, name: names.get(r.user_id) || "Name not given" })));
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function review(id: string, approve: boolean) {
    const reason = reasons[id]?.trim();
    if (!approve && !reason) return setMessage("Type a reason before rejecting.");
    const { error } = await supabase.rpc("admin_review_role_request", {
      _request_id: id,
      _approve: approve,
      ...(reason ? { _reason: reason } : {}),
    });
    if (!error) await deleteId(items?.find((r) => r.id === id)?.user_id ?? "");
    setMessage(error ? error.message : approve ? "Approved." : "Rejected.");
    return load();
  }

  return (
    <>
      <h2 className="font-display text-2xl font-semibold">Access requests</h2>
      {message && <p role="status" className="text-sm">{message}</p>}
      {items?.length === 0 && <p>No requests are waiting.</p>}
      {items?.map((r) => (
        <section key={r.id} className="space-y-3 rounded-xl border border-border bg-card p-4">
          <p className="font-semibold">{r.name}</p>
          <p className="text-sm">
            Wants <span className="capitalize">{r.role}</span> access · {new Date(r.created_at).toLocaleDateString()}
          </p>
          {r.details && (
            <dl className="text-sm">
              {Object.entries(r.details).map(([key, value]) =>
                value ? <div key={key} className="flex gap-2"><dt className="capitalize">{key}:</dt><dd>{value}</dd></div> : null,
              )}
            </dl>
          )}
          <IdView userId={r.user_id} />
          <p className="break-all text-xs text-muted-foreground">Account ID: {r.user_id}</p>
          <input
            className={inputClass}
            placeholder="Reason (needed to reject)"
            aria-label="Reason"
            value={reasons[r.id] ?? ""}
            onChange={(e) => setReasons({ ...reasons, [r.id]: e.target.value })}
          />
          <div className="flex gap-2">
            <Button variant="forest" className="flex-1" onClick={() => review(r.id, true)}>Approve</Button>
            <Button variant="outline-forest" className="flex-1" onClick={() => review(r.id, false)}>Reject</Button>
          </div>
        </section>
      ))}
    </>
  );
}
