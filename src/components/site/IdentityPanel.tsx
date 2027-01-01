import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

type Lister = { user_id: string; email: string; name: string | null; checked_at: string | null };

export function IdentityPanel() {
  const [items, setItems] = useState<Lister[]>();
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc("admin_list_listers");
    if (error) setMessage(error.message);
    else setItems(data);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function set(person: Lister, checked: boolean) {
    if (checked && !window.confirm(`Have you seen ${person.email}'s ID in person?`)) return;
    const { error } = await supabase.rpc("admin_set_identity_check", { _user_id: person.user_id, _checked: checked });
    setMessage(error ? error.message : "Saved.");
    await load();
  }

  return (
    <>
      <h2 className="font-display text-2xl font-semibold">Identity checks</h2>
      <p className="text-sm">Check the ID in person. Do not copy it or record the NIN.</p>
      {message && <p role="status" className="text-sm">{message}</p>}
      {items?.length === 0 && <p>No landlords or agents yet.</p>}
      {items?.map((p) => (
        <div key={p.user_id} className="space-y-2 rounded-xl border border-border bg-card p-3 text-sm">
          <p className="font-semibold">{p.name || "Name not given"}</p>
          <p className="break-all">{p.email}</p>
          {p.checked_at && <p>Checked on {new Date(p.checked_at).toLocaleDateString()}</p>}
          <Button variant={p.checked_at ? "outline-forest" : "forest"} className="w-full" onClick={() => set(p, !p.checked_at)}>
            {p.checked_at ? "Remove badge" : "Mark identity checked"}
          </Button>
        </div>
      ))}
    </>
  );
}
