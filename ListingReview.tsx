import { useState } from "react";

import { inputClass } from "@/components/site/AuthShell";
import { ListingCard, useListings } from "@/components/site/ListingCards";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export function ListingReview() {
  const { items, error, load } = useListings({ status: "pending" });
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");

  async function review(id: string, approve: boolean) {
    const reason = reasons[id]?.trim();
    if (!approve && !reason) return setMessage("Type a reason before rejecting.");
    const { error } = await supabase.rpc("admin_review_listing", {
      _id: id,
      _approve: approve,
      ...(reason ? { _reason: reason } : {}),
    });
    setMessage(error ? error.message : approve ? "Approved." : "Rejected.");
    return load();
  }

  return (
    <>
      <h2 className="font-display text-2xl font-semibold">Properties waiting</h2>
      <p role="status" className="text-sm">{message || error}</p>
      {items.length === 0 && <p>No properties are waiting.</p>}
      {items.map((item) => (
        <ListingCard key={item.id} item={item}>
          <input
            className={inputClass}
            aria-label="Reason"
            placeholder="Reason (needed to reject)"
            value={reasons[item.id] ?? ""}
            onChange={(e) => setReasons({ ...reasons, [item.id]: e.target.value })}
          />
          <div className="flex gap-2">
            <Button variant="forest" className="flex-1" onClick={() => review(item.id, true)}>Approve</Button>
            <Button variant="outline-forest" className="flex-1" onClick={() => review(item.id, false)}>Reject</Button>
          </div>
        </ListingCard>
      ))}
    </>
  );
}
