import { useCallback, useEffect, useState, type FormEvent } from "react";

import { inputClass } from "@/components/site/AuthShell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { useSession } from "@/lib/auth";

export function ViewingButton({ listingId }: { listingId: string }) {
  const session = useSession();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [when, setWhen] = useState("");
  const [message, setMessage] = useState("");

  if (!session) return null;

  async function submit(event: FormEvent) {
    event.preventDefault();
    const date = new Date(when);
    if (date <= new Date()) return setMessage("Choose a time in the future.");
    const { error } = await supabase.from("viewing_requests").insert({
      listing_id: listingId,
      name: name.trim(),
      phone: phone.replace(/\s/g, ""),
      preferred_at: date.toISOString(),
    });
    if (error) {
      return setMessage(
        error.code === "23505"
          ? "You already have a request waiting for this property."
          : "Could not send. Check your number. You cannot request your own property.",
      );
    }
    setOpen(false);
    return setMessage("Sent. See the reply under My account > Viewings.");
  }

  return (
    <div className="space-y-2">
      {!open && (
        <Button variant="forest" className="w-full" onClick={() => setOpen(true)}>Request a viewing</Button>
      )}
      {open && (
        <form onSubmit={submit} className="space-y-2">
          <input aria-label="Your name" placeholder="Your name" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={80} required />
          <input type="tel" aria-label="Your phone number" placeholder="Your phone number" className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} required />
          <label className="block text-sm font-semibold">
            Preferred date and time
            <input type="datetime-local" className={inputClass} value={when} onChange={(e) => setWhen(e.target.value)} required />
          </label>
          <p className="text-sm">Your name and number are shared with whoever listed this property.</p>
          <Button type="submit" variant="forest" className="w-full">Send request</Button>
        </form>
      )}
      {message && <p role="status" className="text-sm">{message}</p>}
    </div>
  );
}

type Viewing = Database["public"]["Tables"]["viewing_requests"]["Row"];

/** `agent` shows requests for your properties; otherwise the requests you sent. */
export function ViewingList({ userId, agent = false }: { userId: string; agent?: boolean }) {
  const [items, setItems] = useState<Viewing[]>();
  const [replies, setReplies] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const query = supabase.from("viewing_requests").select("*").order("preferred_at");
    const { data, error } = await (agent ? query.neq("tenant_id", userId) : query.eq("tenant_id", userId));
    if (error) setMessage("Viewings could not be loaded.");
    else setItems(data);
  }, [userId, agent]);

  useEffect(() => {
    void load();
  }, [load]);

  async function respond(id: string, accept: boolean) {
    const reply = replies[id]?.trim();
    const { error } = await supabase.rpc("respond_viewing", {
      _id: id,
      _accept: accept,
      ...(reply ? { _reply: reply } : {}),
    });
    setMessage(error ? error.message : "Reply saved.");
    await load();
  }

  async function cancel(id: string) {
    const { error } = await supabase.rpc("cancel_viewing", { _id: id });
    setMessage(error ? error.message : "Cancelled.");
    await load();
  }

  return (
    <>
      {message && <p role="status" className="text-sm">{message}</p>}
      {items?.length === 0 && <p>No viewing requests yet.</p>}
      {items?.map((v) => (
        <section key={v.id} className="space-y-2 rounded-xl border border-border bg-card p-4 text-sm">
          <p className="font-semibold">{v.listing_title}</p>
          <p>{new Date(v.preferred_at).toLocaleString()} · {v.status}</p>
          {v.reply && <p>Reply: {v.reply}</p>}
          {agent && v.status !== "cancelled" && (
            <p>
              {v.name} · <a className="underline" href={`tel:${v.phone}`}>{v.phone}</a>
            </p>
          )}
          {agent && v.status === "pending" && (
            <>
              <input aria-label="Reply" placeholder="Reply, or suggest another time" maxLength={500} className={inputClass} value={replies[v.id] ?? ""} onChange={(e) => setReplies({ ...replies, [v.id]: e.target.value })} />
              <div className="flex gap-2">
                <Button variant="forest" className="flex-1" onClick={() => respond(v.id, true)}>Accept</Button>
                <Button variant="outline-forest" className="flex-1" onClick={() => respond(v.id, false)}>Decline</Button>
              </div>
            </>
          )}
          {!agent && (v.status === "pending" || v.status === "accepted") && (
            <Button variant="outline-forest" className="w-full" onClick={() => cancel(v.id)}>Cancel request</Button>
          )}
        </section>
      ))}
    </>
  );
}
