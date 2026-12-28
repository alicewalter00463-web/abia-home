import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { AuthShell, inputClass } from "@/components/site/AuthShell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/auth";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "New password | AbiaHome" }] }),
  component: ResetPassword,
});

function ResetPassword() {
  const session = useSession();
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    const { error } = await supabase.auth.updateUser({ password });
    setMessage(error ? error.message : "Your password has been changed.");
  }

  return (
    <AuthShell title="Choose a new password">
      {session === undefined ? (
        <p>Loading…</p>
      ) : session === null ? (
        <p>This reset link is invalid or has expired. Request a new one from the sign-in page.</p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-semibold">
            New password
            <input className={inputClass} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={8} required />
          </label>
          <Button type="submit" variant="forest" size="xl" className="w-full">Save password</Button>
        </form>
      )}
      {message && <p role="status" className="text-sm">{message}</p>}
      <Link to="/login" className="text-sm font-semibold text-forest underline">Go to sign in</Link>
    </AuthShell>
  );
}
