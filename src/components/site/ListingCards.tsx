import { useCallback, useEffect, useState, type ReactNode } from "react";

import { FeeList } from "@/components/site/Fees";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Listing = Database["public"]["Tables"]["listings"]["Row"] & { photos: string[]; checkedAt?: string | undefined };

const PUBLIC_COLUMNS =
  "id,title,purpose,category,price,city,area,bedrooms,description,whatsapp,status,created_at,agency_fee,legal_fee,caution_fee,inspection_fee";

export function useListings(filter: { status?: string; ownerId?: string }) {
  const { status, ownerId } = filter;
  const [items, setItems] = useState<Listing[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    let query = supabase
      .from("listings")
      .select(ownerId ? "*" : PUBLIC_COLUMNS)
      .order("created_at", { ascending: false });
    if (status) query = query.eq("status", status);
    if (ownerId) query = query.eq("owner_id", ownerId);
    const { data, error } = await query;
    if (error) return setError(error.message);
    const rows = data as unknown as Listing[];
    const { data: images } = await supabase
      .from("listing_images")
      .select("listing_id,path")
      .in("listing_id", rows.map((r) => r.id));
    const signed = images?.length
      ? await supabase.storage.from("listing-photos").createSignedUrls(images.map((i) => i.path), 3600)
      : undefined;
    const urls = new Map(signed?.data?.map((s) => [s.path, s.signedUrl]));
    const { data: checks } = await supabase.rpc("checked_listings");
    const checked = new Map(checks?.map((k) => [k.listing_id, k.checked_at]));
    return setItems(
      rows.map((r) => ({
        ...r,
        checkedAt: checked.get(r.id),
        photos: (images ?? []).filter((i) => i.listing_id === r.id).flatMap((i) => urls.get(i.path) ?? []),
      })),
    );
  }, [status, ownerId]);

  useEffect(() => {
    void load();
  }, [load]);

  return { items, error, load };
}

export function ListingCard({ item, children }: { item: Listing; children?: ReactNode }) {
  return (
    <article className="space-y-2 rounded-xl border border-border bg-card p-3">
      {item.photos.length > 0 && (
        <div className="flex gap-2 overflow-x-auto">
          {item.photos.map((url) => (
            <img key={url} src={url} alt={item.title} className="h-48 w-full shrink-0 rounded-lg object-cover" />
          ))}
        </div>
      )}
      <h3 className="font-semibold">{item.title}</h3>
      {item.checkedAt && (
        <p className="text-sm font-semibold text-forest">
          ✓ Identity checked {new Date(item.checkedAt).toLocaleDateString()} (not proof of ownership)
        </p>
      )}
      <p className="text-lg font-bold text-forest">₦{Number(item.price).toLocaleString()}</p>
      <p className="text-sm">{item.purpose === "rent" ? "Annual rent" : "Selling price"}</p>
      <FeeList values={item} price={item.price} />
      <p className="text-sm">
        For {item.purpose} · {item.category} · {item.area}, {item.city}
        {item.bedrooms ? ` · ${item.bedrooms} bed` : ""}
      </p>
      <p className="whitespace-pre-line text-sm">{item.description}</p>
      {children}
    </article>
  );
}

export function LiveListings() {
  const { items } = useListings({ status: "approved" });
  if (items.length === 0) return null;
  return (
    <section id="live-listings" className="mx-auto max-w-5xl space-y-4 px-5 py-12">
      <h2 className="font-display text-3xl font-semibold">Approved properties</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <ListingCard key={item.id} item={item}>
            <a
              className="inline-block font-semibold text-forest underline"
              href={`https://wa.me/${item.whatsapp.replace(/^\+/, "").replace(/^0/, "234")}`}
              target="_blank"
              rel="noreferrer"
            >
              Contact on WhatsApp
            </a>
          </ListingCard>
        ))}
      </div>
    </section>
  );
}
