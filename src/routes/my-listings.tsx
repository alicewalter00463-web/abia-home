import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { AuthShell, inputClass } from "@/components/site/AuthShell";
import { ListingCard, useListings } from "@/components/site/ListingCards";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/auth";

export const Route = createFileRoute("/my-listings")({
  head: () => ({ meta: [{ title: "My properties | AbiaHome" }] }),
  component: Page,
});

function Page() {
  const session = useSession();
  if (session) return <Mine userId={session.user.id} />;
  return (
    <AuthShell title={session === null ? "Please sign in" : "Loading…"}>
      <Link to="/login" className="underline">Go to sign in</Link>
    </AuthShell>
  );
}

// Redrawing a photo drops hidden data such as the GPS location where it was taken.
async function cleanPhoto(file: File) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Photo could not be read"))), "image/jpeg", 0.85),
  );
}

function Mine({ userId }: { userId: string }) {
  const { items, error, load } = useListings({ ownerId: userId });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const files = data.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
    if (files.length > 6) return setMessage("Choose no more than 6 photos.");
    setBusy(true);
    setMessage("Uploading…");
    const { data: listing, error } = await supabase
      .from("listings")
      .insert({
        title: text("title"),
        purpose: text("purpose"),
        category: text("category"),
        price: Number(text("price")),
        area: text("area"),
        bedrooms: text("bedrooms") ? Number(text("bedrooms")) : null,
        description: text("description"),
        whatsapp: text("whatsapp").replace(/\s/g, ""),
      })
      .select("id")
      .single();
    if (error) {
      setBusy(false);
      return setMessage(error.message);
    }
    const problems: string[] = [];
    const address = await supabase
      .from("listing_private")
      .insert({ listing_id: listing.id, address: text("address") });
    if (address.error) problems.push(address.error.message);
    for (const file of files) {
      const path = `${userId}/${listing.id}/${crypto.randomUUID()}`;
      const photo = await cleanPhoto(file).catch(() => null);
      if (!photo) {
        problems.push(`${file.name}: could not be read`);
        continue;
      }
      const upload = await supabase.storage.from("listing-photos").upload(path, photo, { contentType: "image/jpeg" });
      const failed = upload.error ?? (await supabase.from("listing_images").insert({ listing_id: listing.id, path })).error;
      if (failed) problems.push(`${file.name}: ${failed.message}`);
    }
    form.reset();
    setBusy(false);
    setMessage(problems.length ? `Saved, but: ${problems.join("; ")}` : "Sent for approval.");
    return load();
  }

  async function unavailable(id: string) {
    const { error } = await supabase.rpc("mark_listing_unavailable", { _id: id });
    setMessage(error ? error.message : "Marked unavailable.");
    await load();
  }

  return (
    <AuthShell title="My properties">
      <form onSubmit={submit} className="space-y-3">
        <input name="title" className={inputClass} placeholder="Title, e.g. 2 bedroom flat" minLength={5} maxLength={120} required />
        <select name="purpose" aria-label="Purpose" className={inputClass}>
          <option value="rent">For rent</option>
          <option value="sale">For sale</option>
        </select>
        <select name="category" aria-label="Category" className={inputClass}>
          <option value="house">House or flat</option>
          <option value="commercial">Shop or commercial</option>
          <option value="land">Land</option>
        </select>
        <input name="price" type="number" min="1" className={inputClass} placeholder="Price in naira" required />
        <input name="area" className={inputClass} placeholder="Area in Umuahia" required />
        <input name="address" className={inputClass} placeholder="Full address (kept private)" required />
        <input name="bedrooms" type="number" min="0" max="20" className={inputClass} placeholder="Bedrooms (optional)" />
        <textarea name="description" rows={4} maxLength={3000} className={`${inputClass} h-auto py-2`} placeholder="Description" required />
        <input name="whatsapp" type="tel" className={inputClass} placeholder="WhatsApp number (shown publicly)" required />
        <label className="block text-sm font-semibold">
          Photos (up to 6, 5 MB each)
          <input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple className="block w-full py-2" />
        </label>
        <Button type="submit" variant="forest" size="xl" className="w-full" disabled={busy}>Submit property</Button>
      </form>
      <p role="status" className="text-sm">{message || error}</p>
      {items.map((item) => (
        <ListingCard key={item.id} item={item}>
          <p className="text-sm font-semibold">
            Status: {item.status}
            {item.rejection_reason ? ` (${item.rejection_reason})` : ""}
          </p>
          {item.status !== "unavailable" && (
            <Button variant="outline-forest" className="w-full" onClick={() => unavailable(item.id)}>
              Mark unavailable
            </Button>
          )}
        </ListingCard>
      ))}
    </AuthShell>
  );
}
