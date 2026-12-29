import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";

import { AuthShell, inputClass } from "@/components/site/AuthShell";
import { ListingReview } from "@/components/site/ListingReview";
import { ReportReview } from "@/components/site/ReportReview";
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
  return <Requests />;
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
    setMessage(error ? error.message : approve ? "Approved." : "Rejected.");
    return load();
  }

  return (
    <AuthShell title="Access requests">
      {message && <p role="status" className="text-sm">{message}</p>}
      {items?.length === 0 && <p>No requests are waiting.</p>}
      {items?.map((r) => (
        <section key={r.id} className="space-y-3 rounded-xl border border-border bg-card p-4">
          <p className="font-semibold">{r.name}</p>
          <p className="text-sm">
            Wants <span className="capitalize">{r.role}</span> access · {new Date(r.created_at).toLocaleDateString()}
          </p>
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
      <ListingReview />
      <ReportReview />
      <AdminList />
      <Link to="/login" className="text-sm font-semibold text-forest underline">Your account</Link>
    </AuthShell>
  );
}
