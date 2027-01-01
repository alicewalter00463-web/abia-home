import { useEffect, useState, type ChangeEvent } from "react";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const STEPS = {
  agent: ["Identity check", "Operating-area confirmation", "First listing check"],
  landlord: ["Identity check", "Ownership confirmation", "Property and fees check"],
} as const;

export function Steps({ role }: { role: "agent" | "landlord" }) {
  return (
    <section className="space-y-3 rounded-2xl border border-border bg-card p-4">
      <p className="text-xs font-bold uppercase text-terracotta">{role} pending</p>
      <h2 className="font-display text-2xl font-semibold">Application received.</h2>
      <ol className="space-y-2 rounded-xl bg-secondary p-3 text-sm">
        {STEPS[role].map((step, i) => (
          <li key={step} className="flex justify-between gap-2">
            <span className="font-semibold">{i + 1}. {step}</span>
            <span>{i === 0 ? "In progress" : "Pending"}</span>
          </li>
        ))}
      </ol>
      <p className="text-sm font-semibold text-terracotta">You cannot publish listings until you are approved.</p>
    </section>
  );
}

const bucket = () => supabase.storage.from("id-documents");

export function IdUpload({ userId }: { userId: string }) {
  const [uploaded, setUploaded] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    bucket().list(userId).then(({ data }) => setUploaded(!!data?.length));
  }, [userId]);

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5_242_880) return setMessage("Choose a file under 5 MB.");
    setMessage("Uploading…");
    await bucket().remove([`${userId}/id`]);
    const { error } = await bucket().upload(`${userId}/id`, file, { contentType: file.type });
    setUploaded(!error);
    return setMessage(error ? "Upload failed. Use a JPG, PNG or PDF." : "Received.");
  }

  return (
    <label className="block space-y-2 rounded-2xl border-2 border-dashed border-border bg-secondary p-5 text-center text-sm">
      <span className="block font-semibold">{uploaded ? "ID uploaded. Tap to replace it." : "Upload ID for verification: JPG, PNG or PDF"}</span>
      <span className="block">Max 5 MB. Only AbiaHome admins can see it, and it is deleted after review.</span>
      <input type="file" accept="image/jpeg,image/png,application/pdf" onChange={upload} className="block w-full" />
      {message && <span role="status" className="block">{message}</span>}
    </label>
  );
}

export function IdView({ userId }: { userId: string }) {
  const [message, setMessage] = useState("");

  async function open() {
    const { data } = await bucket().createSignedUrl(`${userId}/id`, 120);
    if (!data) return setMessage("No ID uploaded yet.");
    // Same tab: phone browsers block new windows opened after a wait.
    window.location.assign(data.signedUrl);
  }

  return (
    <>
      <Button variant="outline-forest" className="w-full" onClick={open}>View ID document</Button>
      {message && <p role="status" className="text-sm">{message}</p>}
    </>
  );
}

export const deleteId = (userId: string) => bucket().remove([`${userId}/id`]);
