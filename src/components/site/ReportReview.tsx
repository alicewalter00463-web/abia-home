import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Report = Database["public"]["Tables"]["listing_reports"]["Row"] & { title: string };

export function ReportReview() {
  const [items, setItems] = useState<Report[]>([]);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("listing_reports").select("*").eq("status", "open").order("created_at");
    if (error) return setMessage(error.message);
    const { data: listings } = await supabase.from("listings").select("id,title").in("id", data.map((r) => r.listing_id));
    const titles = new Map(listings?.map((l) => [l.id, l.title]));
    return setItems(data.map((r) => ({ ...r, title: titles.get(r.listing_id) ?? "Property" })));
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function resolve(report: Report, takeDown: boolean) {
    if (takeDown) {
      const { error } = await supabase.rpc("mark_listing_unavailable", { _id: report.listing_id });
      if (error) return setMessage(error.message);
    }
    const { error } = await supabase.from("listing_reports").update({ status: "resolved" }).eq("id", report.id);
    setMessage(error ? error.message : "Done.");
    return load();
  }

  return (
    <>
      <h2 className="font-display text-2xl font-semibold">Reports</h2>
      {message && <p role="status" className="text-sm">{message}</p>}
      {items.length === 0 && <p>No open reports.</p>}
      {items.map((r) => (
        <section key={r.id} className="space-y-2 rounded-xl border border-border bg-card p-4 text-sm">
          <p className="font-semibold">{r.title}</p>
          <p>{r.reason}{r.details ? `: ${r.details}` : ""}</p>
          <div className="flex gap-2">
            <Button variant="forest" className="flex-1" onClick={() => resolve(r, true)}>Take down</Button>
            <Button variant="outline-forest" className="flex-1" onClick={() => resolve(r, false)}>Dismiss</Button>
          </div>
        </section>
      ))}
    </>
  );
}
