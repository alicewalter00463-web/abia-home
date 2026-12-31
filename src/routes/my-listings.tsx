import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { EditListing } from "@/components/site/EditListing";
import { FeeInputs, feesFrom } from "@/components/site/Fees";
import { ViewingList } from "@/components/site/Viewings";
import { AuthShell, inputClass } from "@/components/site/AuthShell";
import { ListingCard, useListings } from "@/components/site/ListingCards";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/auth";
import { cleanPhoto } from "@/lib/photos";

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

const TABS = ["Overview", "My properties", "Add property", "Viewings"] as const;
type Tab = (typeof TABS)[number];

function Mine({ userId }: { userId: string }) {
  const { items, error, load } = useListings({ ownerId: userId });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<Tab>("Overview");
  const total = (status: string) => items.filter((i) => i.status === status).length;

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
        ...feesFrom(data),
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

  async function change(fn: "close_listing" | "renew_listing", id: string) {
    const { error } = await supabase.rpc(fn, { _id: id });
    setMessage(error ? error.message : "Updated.");
    await load();
  }

  async function unavailable(id: string) {
    const { error } = await supabase.rpc("mark_listing_unavailable", { _id: id });
    setMessage(error ? error.message : "Marked unavailable.");
    await load();
  }

  return (
    <div className="min-h-screen bg-background md:flex">
      <aside className="bg-forest p-4 md:w-60 md:shrink-0">
        <p className="font-display text-xl font-semibold text-on-dark">AbiaHome Agent</p>
        <nav className="mt-4 flex flex-wrap gap-2 md:flex-col">
          {TABS.map((name) => (
            <button
              key={name}
              type="button"
              aria-current={tab === name ? "page" : undefined}
              onClick={() => setTab(name)}
              className={`rounded-xl px-4 py-2 text-left text-sm font-semibold ${tab === name ? "bg-card text-forest" : "text-on-dark"}`}
            >
              {name}
            </button>
          ))}
        </nav>
        <div className="mt-4 flex gap-4 text-sm text-on-dark underline md:flex-col">
          <Link to="/">View site</Link>
          <Link to="/login">My account</Link>
        </div>
      </aside>
      <main className="w-full max-w-3xl space-y-4 p-5 pb-24">
        <h1 className="font-display text-3xl font-semibold">{tab}</h1>
        <p role="status" className="text-sm">{message || error}</p>
        {tab === "Overview" && (
          <div className="grid grid-cols-2 gap-3">
            {[
              ["All properties", items.length],
              ["Live", total("approved")],
              ["Waiting for approval", total("pending")],
              ["Rejected", total("rejected")],
              ["Unavailable", total("unavailable")],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-border bg-card p-4">
                <span className="block text-3xl font-bold text-forest">{value}</span>
                <span className="block text-sm">{label}</span>
              </div>
            ))}
          </div>
        )}
        {tab === "Viewings" && <ViewingList userId={userId} agent />}
        {/* Hidden rather than removed, so typed details survive a tab change. */}
        <form onSubmit={submit} className={tab === "Add property" ? "space-y-3" : "hidden"}>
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
        <input name="price" type="number" min="1" className={inputClass} placeholder="Annual rent or selling price (₦)" required />
        <FeeInputs />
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
      {tab === "My properties" && items.length === 0 && <p>You have not added a property yet.</p>}
      {tab === "My properties" && items.map((item) => (
        <ListingCard key={item.id} item={item}>
          <EditListing item={item} userId={userId} onDone={load} />
          <p className="text-sm font-semibold">
            Status: {item.status}
            {item.rejection_reason ? ` (${item.rejection_reason})` : ""}
          </p>
          {(item.status === "approved" || item.status === "unavailable") && (
            <Button variant="outline-forest" className="w-full" onClick={() => change("close_listing", item.id)}>
              {item.purpose === "sale" ? "Mark sold" : "Mark rented"}
            </Button>
          )}
          {(item.status === "expired" || item.status === "unavailable") && (
            <Button variant="outline-forest" className="w-full" onClick={() => change("renew_listing", item.id)}>
              Send for approval again
            </Button>
          )}
          {(item.status === "approved" || item.status === "pending") && (
            <Button variant="outline-forest" className="w-full" onClick={() => unavailable(item.id)}>
              Mark unavailable
            </Button>
          )}
        </ListingCard>
      ))}
      </main>
    </div>
  );
}
