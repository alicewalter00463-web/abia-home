import { useCallback, useEffect, useState, type FormEvent } from "react";

import { inputClass } from "@/components/site/AuthShell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export function AdminList() {
  const [admins, setAdmins] = useState<{ user_id: string; email: string }[]>([]);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc("admin_list_admins");
    if (error) setMessage(error.message);
    else setAdmins(data);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function add(event: FormEvent) {
    event.preventDefault();
    const { error } = await supabase.rpc("admin_add_admin", { _email: email });
    setMessage(error ? error.message : "Admin added.");
    if (!error) setEmail("");
    await load();
  }

  async function remove(id: string, address: string) {
    if (!window.confirm(`Remove ${address} as admin?`)) return;
    const { error } = await supabase.rpc("admin_remove_admin", { _user_id: id });
    if (error) {
      setMessage(error.message);
      return;
    }
    // Reload so that someone who removed themselves loses the page at once.
    window.location.reload();
  }

  return (
    <>
      <h2 className="font-display text-2xl font-semibold">Admins</h2>
      {message && <p role="status" className="text-sm">{message}</p>}
      <ul className="space-y-2 text-sm">
        {admins.map((a) => (
          <li key={a.user_id} className="flex items-center gap-2 rounded-xl border border-border bg-card p-3">
            <span className="flex-1 break-all">{a.email}</span>
            <Button variant="outline-forest" size="sm" onClick={() => remove(a.user_id, a.email)}>
              Remove
            </Button>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="space-y-2">
        <input type="email" aria-label="New admin email" placeholder="New admin's email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Button type="submit" variant="forest" className="w-full">Add admin</Button>
      </form>
    </>
  );
}
