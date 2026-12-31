import { useState, type FormEvent } from "react";

import { inputClass } from "@/components/site/AuthShell";
import { FeeInputs, feesFrom } from "@/components/site/Fees";
import type { Listing } from "@/components/site/ListingCards";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { cleanPhoto } from "@/lib/photos";

type Props = { item: Listing; userId: string; onDone: () => unknown };

export function EditListing({ item, userId, onDone }: Props) {
  const [open, setOpen] = useState(false);
  const [address, setAddress] = useState("");
  const [photos, setPhotos] = useState<{ id: string; path: string }[]>([]);
  const [remove, setRemove] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function start() {
    const [hidden, images] = await Promise.all([
      supabase.from("listing_private").select("address").eq("listing_id", item.id).maybeSingle(),
      supabase.from("listing_images").select("id,path").eq("listing_id", item.id),
    ]);
    if (hidden.error || images.error) return setMessage("Could not open. Please try again.");
    setAddress(hidden.data?.address ?? "");
    setPhotos(images.data);
    setRemove([]);
    setMessage("");
    return setOpen(true);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const files = data.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
    if (photos.length - remove.length + files.length > 6) return setMessage("Keep no more than 6 photos.");
    setBusy(true);
    const { error } = await supabase
      .from("listings")
      .update({
        title: text("title"),
        purpose: text("purpose"),
        category: text("category"),
        price: Number(text("price")),
        ...feesFrom(data),
        area: text("area"),
        bedrooms: text("bedrooms") ? Number(text("bedrooms")) : null,
        description: text("description"),
        whatsapp: text("whatsapp").replace(/\s/g, ""),
      })
      .eq("id", item.id);
    if (error) {
      setBusy(false);
      return setMessage(error.message);
    }
    const problems: string[] = [];
    const hidden = await supabase.from("listing_private").upsert({ listing_id: item.id, address: address.trim() });
    if (hidden.error) problems.push("address");
    for (const photo of photos.filter((p) => remove.includes(p.id))) {
      const row = await supabase.from("listing_images").delete().eq("id", photo.id);
      if (row.error) problems.push("removing a photo");
      else await supabase.storage.from("listing-photos").remove([photo.path]);
    }
    for (const file of files) {
      const path = `${userId}/${item.id}/${crypto.randomUUID()}`;
      const clean = await cleanPhoto(file).catch(() => null);
      const upload = clean
        ? await supabase.storage.from("listing-photos").upload(path, clean, { contentType: "image/jpeg" })
        : null;
      const failed =
        !upload || upload.error || (await supabase.from("listing_images").insert({ listing_id: item.id, path })).error;
      if (failed) problems.push(file.name);
    }
    setBusy(false);
    setOpen(false);
    setMessage(problems.length ? `Saved, except: ${problems.join(", ")}` : "Saved.");
    return onDone();
  }

  if (!open) {
    return (
      <>
        <Button variant="outline-forest" className="w-full" onClick={start}>Edit</Button>
        {message && <p role="status" className="text-sm">{message}</p>}
      </>
    );
  }

  return (
    <form onSubmit={save} className="space-y-3">
      <p className="text-sm">Changes go back to an admin for approval before they show publicly.</p>
      <input name="title" aria-label="Title" className={inputClass} defaultValue={item.title} minLength={5} maxLength={120} required />
      <select name="purpose" aria-label="Purpose" className={inputClass} defaultValue={item.purpose}>
        <option value="rent">For rent</option>
        <option value="sale">For sale</option>
      </select>
      <select name="category" aria-label="Category" className={inputClass} defaultValue={item.category}>
        <option value="house">House or flat</option>
        <option value="commercial">Shop or commercial</option>
        <option value="land">Land</option>
      </select>
      <input name="price" type="number" min="1" aria-label="Price" className={inputClass} defaultValue={item.price} required />
      <FeeInputs values={item} />
      <input name="area" aria-label="Area" className={inputClass} defaultValue={item.area} required />
      <input aria-label="Private address" placeholder="Full address (kept private)" className={inputClass} value={address} onChange={(e) => setAddress(e.target.value)} required />
      <input name="bedrooms" type="number" min="0" max="20" aria-label="Bedrooms" placeholder="Bedrooms" className={inputClass} defaultValue={item.bedrooms ?? ""} />
      <textarea name="description" aria-label="Description" rows={4} maxLength={3000} className={`${inputClass} h-auto py-2`} defaultValue={item.description} required />
      <input name="whatsapp" type="tel" aria-label="WhatsApp number" className={inputClass} defaultValue={item.whatsapp} required />
      {photos.map((p, i) => (
        <label key={p.id} className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={remove.includes(p.id)}
            onChange={(e) => setRemove(e.target.checked ? [...remove, p.id] : remove.filter((id) => id !== p.id))}
          />
          Remove photo {i + 1}
        </label>
      ))}
      <label className="block text-sm font-semibold">
        Add photos
        <input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple className="block w-full py-2" />
      </label>
      {message && <p role="status" className="text-sm">{message}</p>}
      <Button type="submit" variant="forest" className="w-full" disabled={busy}>{busy ? "Saving…" : "Save changes"}</Button>
      <Button type="button" variant="outline-forest" className="w-full" onClick={() => setOpen(false)}>Cancel</Button>
    </form>
  );
}
