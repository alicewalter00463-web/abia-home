import { useCallback, useEffect, useState } from "react";

import { inputClass } from "@/components/site/AuthShell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Report = Database["public"]["Tables"]["listing_reports"]["Row"] & { title: string };

export const REPORT_STATUS: Record<string, string> = {
  received: "Received",
  investigating: "Under investigation",
  resolved: "Resolved",
  escalated: "Escalated",
};

export function useReports(reporterId?: string) {
  const [items, setItems] = useState<Report[]>();
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    let query = supabase.from("listing_reports").select("*").order("created_at", { ascending: false });
    if (reporterId) query = query.eq("reporter_id", reporterId);
    const { data, error } = await query;
    if (error) return setError("Complaints could not be loaded.");
    const { data: listings } = await supabase.from("listings").select("id,title").in("id", data.map((r) => r.listing_id));
    const titles = new Map(listings?.map((l) => [l.id, l.title]));
    return setItems(data.map((r) => ({ ...r, title: titles.get(r.listing_id) ?? "Property no longer listed" })));
  }, [reporterId]);

  useEffect(() => {
    void load();
  }, [load]);

  return { items, error, load };
}

export function ReportCard({ report, children }: { report: Report; children?: React.ReactNode }) {
  return (
    <section className="space-y-2 rounded-xl border border-border bg-card p-4 text-sm">
      <p className="font-semibold">{report.title}</p>
      <p>{report.reason}{report.details ? `: ${report.details}` : ""}</p>
      <p>Status: <span className="font-semibold">{REPORT_STATUS[report.status] ?? report.status}</span></p>
      {report.admin_note && <p>Note from AbiaHome: {report.admin_note}</p>}
      {children}
    </section>
  );
}

export function ReportReview() {
  const { items, error, load } = useReports();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");

  async function move(report: Report, status: string) {
    const note = notes[report.id]?.trim();
    const { error } = await supabase
      .from("listing_reports")
      .update({ status, ...(note ? { admin_note: note } : {}) })
      .eq("id", report.id);
    setMessage(error ? error.message : "Updated.");
    return load();
  }

  async function takeDown(report: Report) {
    const { error } = await supabase.rpc("mark_listing_unavailable", { _id: report.listing_id });
    setMessage(error ? error.message : "Property taken down.");
  }

  return (
    <>
      <h2 className="font-display text-2xl font-semibold">Complaints</h2>
      <p role="status" className="text-sm">{message || error}</p>
      {items?.length === 0 && <p>No complaints.</p>}
      {items?.map((r) => (
        <ReportCard key={r.id} report={r}>
          {r.status !== "resolved" && (
            <>
              <input aria-label="Note" placeholder="Note the reporter can see" maxLength={500} className={inputClass} value={notes[r.id] ?? ""} onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })} />
              {r.status === "received" ? (
                <Button variant="forest" className="w-full" onClick={() => move(r, "investigating")}>Start investigation</Button>
              ) : (
                <Button variant="forest" className="w-full" onClick={() => move(r, "resolved")}>Mark resolved</Button>
              )}
              {r.status === "investigating" && (
                <Button variant="outline-forest" className="w-full" onClick={() => move(r, "escalated")}>Escalate</Button>
              )}
              <Button variant="outline-forest" className="w-full" onClick={() => takeDown(r)}>Take property down</Button>
            </>
          )}
        </ReportCard>
      ))}
    </>
  );
}

export function MyReports({ userId }: { userId: string }) {
  const { items, error } = useReports(userId);
  return (
    <>
      {error && <p role="alert">{error}</p>}
      {items?.length === 0 && <p>You have not sent any complaints.</p>}
      {items?.map((r) => <ReportCard key={r.id} report={r} />)}
    </>
  );
}
