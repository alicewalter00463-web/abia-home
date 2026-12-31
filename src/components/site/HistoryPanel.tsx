import { useCallback, useEffect, useState } from "react";

import { inputClass } from "@/components/site/AuthShell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const GROUPS = [
  ["rented", "Rented"],
  ["sold", "Sold"],
  ["expired", "Expired"],
  ["rejected", "Rejected"],
  ["removed", "Removed (including fraudulent or misleading)"],
] as const;

type Row = { id: string; title: string; owner: string; detail: string };

async function loadData(group: string) {
  const [events, live, suspended] = await Promise.all([
    group === "suspended"
      ? { data: [], error: null }
      : supabase.from("listing_history").select("id,listing_id,reason,created_at").eq("to_status", group).order("created_at", { ascending: false }),
    supabase.from("listings").select("id,title,owner_id,status"),
    supabase.from("profiles").select("id,display_name,is_suspended"),
  ]);
  if (events.error || live.error || suspended.error) throw new Error("load");
  const names = new Map(suspended.data.map((p) => [p.id, p.display_name || "Name not given"]));
  const listings = new Map(live.data.map((l) => [l.id, l]));
  return {
    events: events.data.map((e): Row => {
      const listing = listings.get(e.listing_id);
      return {
        id: String(e.id),
        title: listing?.title ?? "Property",
        owner: names.get(listing?.owner_id ?? "") ?? "Unknown",
        detail: `${new Date(e.created_at).toLocaleDateString()}${e.reason ? ` · ${e.reason}` : ""}`,
      };
    }),
    live: live.data.filter((l) => l.status === "approved").map((l) => ({ ...l, owner: names.get(l.owner_id) ?? "Unknown" })),
    suspended: suspended.data.filter((p) => p.is_suspended),
  };
}

export function HistoryPanel() {
  const [group, setGroup] = useState<string>("rented");
  const [data, setData] = useState<Awaited<ReturnType<typeof loadData>>>();
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [category, setCategory] = useState("Fraudulent");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    try {
      setData(await loadData(group));
    } catch {
      setMessage("History could not be loaded.");
    }
  }, [group]);

  useEffect(() => {
    void load();
  }, [load]);

  async function act(run: PromiseLike<{ error: { message: string } | null }>) {
    const { error } = await run;
    setMessage(error ? error.message : "Done.");
    await load();
  }

  async function suspension(id: string, suspend: boolean, reason: string) {
    if (suspend && !reason) return setMessage("Type a reason first.");
    return act(supabase.rpc("admin_set_user_suspension", { _target_user_id: id, _suspended: suspend, _reason: reason }));
  }

  return (
    <>
      <h2 className="font-display text-2xl font-semibold">AbiaHome history</h2>
      <p role="status" className="text-sm">{message}</p>
      <select aria-label="History type" className={inputClass} value={group} onChange={(e) => setGroup(e.target.value)}>
        {GROUPS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        <option value="suspended">Suspended agents</option>
      </select>
      {group === "suspended" ? (
        <>
          {data?.suspended.length === 0 && <p>No suspended agents.</p>}
          {data?.suspended.map((p) => (
            <div key={p.id} className="space-y-2 rounded-xl border border-border bg-card p-3 text-sm">
              <p className="font-semibold">{p.display_name || "Name not given"}</p>
              <Button variant="outline-forest" className="w-full" onClick={() => suspension(p.id, false, "")}>Restore account</Button>
            </div>
          ))}
        </>
      ) : (
        <>
          {data?.events.length === 0 && <p>Nothing here yet.</p>}
          {data?.events.map((row) => (
            <div key={row.id} className="rounded-xl border border-border bg-card p-3 text-sm">
              <p className="font-semibold">{row.title}</p>
              <p>{row.owner} · {row.detail}</p>
            </div>
          ))}
        </>
      )}

      <h2 className="font-display text-2xl font-semibold">Manage live properties</h2>
      <select aria-label="Removal category" className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)}>
        <option>Fraudulent</option>
        <option>Misleading</option>
        <option>Other</option>
      </select>
      {data?.live.length === 0 && <p>No live properties.</p>}
      {data?.live.map((l) => {
        const reason = reasons[l.id]?.trim() ?? "";
        return (
          <div key={l.id} className="space-y-2 rounded-xl border border-border bg-card p-3 text-sm">
            <p className="font-semibold">{l.title}</p>
            <p>{l.owner}</p>
            <input aria-label="Reason" placeholder="Reason (required)" className={inputClass} value={reasons[l.id] ?? ""} onChange={(e) => setReasons({ ...reasons, [l.id]: e.target.value })} />
            <Button variant="outline-forest" className="w-full" onClick={() => reason ? act(supabase.rpc("admin_remove_listing", { _id: l.id, _category: category, _reason: reason })) : setMessage("Type a reason first.")}>
              Remove property
            </Button>
            <Button variant="outline-forest" className="w-full" onClick={() => window.confirm(`Suspend ${l.owner}? Their properties will be removed.`) && suspension(l.owner_id, true, reason)}>
              Suspend agent
            </Button>
          </div>
        );
      })}
    </>
  );
}
