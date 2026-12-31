import { useState, type FormEvent } from "react";

import { inputClass } from "@/components/site/AuthShell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export function ReportButton({ listingId }: { listingId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("fake");
  const [details, setDetails] = useState("");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    const { error } = await supabase
      .from("listing_reports")
      .insert({ listing_id: listingId, reason, details: details.trim() || null });
    if (error) return setMessage("Could not send the report. Please try again.");
    setOpen(false);
    return setMessage("Thank you. If you were signed in, track it under My account > Complaints.");
  }

  return (
    <div className="space-y-2 text-sm">
      {!open && !message.startsWith("Thank") && (
        <button type="button" className="block underline" onClick={() => setOpen(true)}>Report this property</button>
      )}
      {open && (
        <form onSubmit={submit} className="space-y-2">
          <select aria-label="Reason" className={inputClass} value={reason} onChange={(e) => setReason(e.target.value)}>
            <option value="fake">Fake property or agent</option>
            <option value="unavailable">Already rented or sold</option>
            <option value="misleading">Wrong photos or details</option>
            <option value="payment">Suspicious payment request</option>
            <option value="other">Something else</option>
          </select>
          <textarea aria-label="Details" maxLength={1000} rows={3} className={`${inputClass} h-auto py-2`} placeholder="Details (optional)" value={details} onChange={(e) => setDetails(e.target.value)} />
          <Button type="submit" variant="outline-forest" className="w-full">Send report</Button>
        </form>
      )}
      {message && <p role="status">{message}</p>}
    </div>
  );
}
