import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, Camera, CheckCircle2, FileImage, ShieldCheck, UploadCloud } from "lucide-react";

export const Route = createFileRoute("/list-property")({
  component: ListProperty,
});

type SubmissionPreview = {
  title: string;
  category: string;
  propertyType: string;
  city: string;
  area: string;
  price: string;
  bedrooms: string;
  bathrooms: string;
  size: string;
  description: string;
};

const inputClass =
  "mt-2 min-h-12 w-full rounded-xl border border-border bg-background px-4 text-sm text-charcoal outline-none transition placeholder:text-muted-foreground focus:border-forest focus:ring-2 focus:ring-forest/10";

function ListProperty() {
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoName, setPhotoName] = useState("");
  const [preview, setPreview] = useState<SubmissionPreview | null>(null);

  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl);
    };
  }, [photoUrl]);

  const handlePhoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) {
      setPhotoName("");
      setPhotoUrl("");
      return;
    }
    if (!file.type.startsWith("image/")) {
      event.currentTarget.value = "";
      setPhotoName("");
      setPhotoUrl("");
      return;
    }
    setPhotoName(file.name);
    setPhotoUrl(URL.createObjectURL(file));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setPreview({
      title: String(values.get("title") ?? ""),
      category: String(values.get("category") ?? ""),
      propertyType: String(values.get("propertyType") ?? ""),
      city: String(values.get("city") ?? ""),
      area: String(values.get("area") ?? ""),
      price: String(values.get("price") ?? ""),
      bedrooms: String(values.get("bedrooms") ?? ""),
      bathrooms: String(values.get("bathrooms") ?? ""),
      size: String(values.get("size") ?? ""),
      description: String(values.get("description") ?? ""),
    });
  };

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container-page flex h-16 items-center justify-between">
          <Link to="/" className="font-display text-xl font-semibold tracking-tight text-forest">AbiaHome</Link>
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-forest"><ArrowLeft className="size-4" /> Back home</Link>
        </div>
      </header>

      <div className="container-page max-w-5xl py-9 sm:py-14">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#f4efe5] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-forest"><ShieldCheck className="size-4" /> Landlords · Agents · Sellers</span>
          <h1 className="mt-5 font-display text-4xl leading-tight font-medium text-charcoal sm:text-5xl">List your property on AbiaHome</h1>
          <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">Share the important details so property seekers can understand what you are offering. Every real listing will go through checks before it can be published.</p>
        </div>

        <div className="mt-9 grid gap-7 lg:grid-cols-[1fr_300px]">
          <form onSubmit={handleSubmit} className="space-y-7 rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-8">
            <section>
              <div className="mb-5"><p className="text-xs font-bold uppercase tracking-[0.14em] text-terracotta">01 · Property information</p><h2 className="mt-2 font-display text-2xl text-charcoal">What are you listing?</h2></div>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="text-sm font-semibold text-charcoal sm:col-span-2">Property title<input name="title" required maxLength={90} placeholder="e.g. Spacious 3-bedroom flat" className={inputClass} /></label>
                <label className="text-sm font-semibold text-charcoal">Listing category<select name="category" required defaultValue="" className={inputClass}><option value="" disabled>Choose category</option><option value="Houses for rent">Houses for rent</option><option value="Commercial rentals">Commercial rentals</option><option value="Houses for sale">Houses for sale</option><option value="Land for sale">Land for sale</option></select></label>
                <label className="text-sm font-semibold text-charcoal">Property type<select name="propertyType" defaultValue="" className={inputClass}><option value="">Choose type (optional)</option><option>Flat / Apartment</option><option>Detached house</option><option>Duplex</option><option>Shop</option><option>Office</option><option>Warehouse</option><option>Plot of land</option><option>Other</option></select></label>
                <label className="text-sm font-semibold text-charcoal">City<select name="city" required defaultValue="" className={inputClass}><option value="" disabled>Choose city</option><option>Umuahia</option><option>Aba</option></select></label>
                <label className="text-sm font-semibold text-charcoal">Area / neighbourhood<input name="area" required maxLength={80} placeholder="e.g. Umuahia North, World Bank Estate" className={inputClass} /></label>
                <label className="text-sm font-semibold text-charcoal">Asking price (₦)<input name="price" required type="number" min="1" step="1000" placeholder="e.g. 850000" className={inputClass} /></label>
                <label className="text-sm font-semibold text-charcoal">Property size<input name="size" maxLength={50} placeholder="e.g. 500 sqm (optional)" className={inputClass} /></label>
                <label className="text-sm font-semibold text-charcoal">Bedrooms<input name="bedrooms" type="number" min="0" max="30" placeholder="If applicable" className={inputClass} /></label>
                <label className="text-sm font-semibold text-charcoal">Bathrooms<input name="bathrooms" type="number" min="0" max="30" placeholder="If applicable" className={inputClass} /></label>
                <label className="text-sm font-semibold text-charcoal sm:col-span-2">Property description<textarea name="description" required minLength={20} maxLength={1200} rows={5} placeholder="Describe the property, access road, facilities and important details. Be accurate and do not hide extra charges." className={inputClass + " py-3"} /></label>
              </div>
            </section>

            <div className="h-px bg-border" />

            <section>
              <div className="mb-5"><p className="text-xs font-bold uppercase tracking-[0.14em] text-terracotta">02 · Property photo</p><h2 className="mt-2 font-display text-2xl text-charcoal">Show the property clearly</h2><p className="mt-2 text-sm text-muted-foreground">Choose one image for this preview. Use a genuine photo you have permission to share.</p></div>
              <label className="flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-secondary/50 p-5 text-center transition hover:border-forest">
                {photoUrl ? <img src={photoUrl} alt="Selected property preview" className="mb-4 max-h-56 w-full rounded-xl object-cover" /> : <span className="mb-3 grid size-12 place-items-center rounded-full bg-card text-forest"><UploadCloud className="size-6" /></span>}
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-forest"><Camera className="size-4" /> {photoName ? "Choose a different photo" : "Choose property photo"}</span>
                <span className="mt-1 text-xs text-muted-foreground">{photoName || "Image files only · preview stays on this device"}</span>
                <input type="file" accept="image/*" onChange={handlePhoto} className="sr-only" />
              </label>
            </section>

            <div className="rounded-2xl border border-dashed border-terracotta/60 bg-[#f4efe5] p-4 text-sm leading-relaxed text-charcoal">
              <strong>Verification comes before publication.</strong>
              <p className="mt-1 text-muted-foreground">AbiaHome will need to verify the owner's or agent's identity and the right to list the property. Do not upload identity documents or title papers here; secure document submission is not connected yet.</p>
            </div>

            <button type="submit" className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-forest px-6 py-3 text-sm font-bold text-white transition hover:bg-forest/90">Preview property submission</button>
            <p className="text-center text-xs text-muted-foreground">Preview only. This form does not send or save a real listing.</p>
          </form>

          <aside className="h-fit space-y-4 lg:sticky lg:top-6">
            <div className="rounded-3xl bg-forest p-6 text-white">
              <span className="grid size-11 place-items-center rounded-full bg-white/10"><CheckCircle2 className="size-5 text-[#d9c18b]" /></span>
              <h2 className="mt-4 font-display text-2xl">How listing review works</h2>
              <ol className="mt-5 space-y-4 text-sm leading-relaxed text-white/85">
                <li><strong className="text-white">1. Submit details</strong><br />Provide accurate property information and photos.</li>
                <li><strong className="text-white">2. Verify identity and authority</strong><br />AbiaHome checks the owner or agent and their right to list.</li>
                <li><strong className="text-white">3. Property review</strong><br />The team reviews the listing before approval.</li>
                <li><strong className="text-white">4. Publish when approved</strong><br />Only approved listings should appear as available.</li>
              </ol>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center gap-2 font-semibold text-charcoal"><FileImage className="size-4 text-terracotta" /> Listing checklist</div>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground"><li>• Accurate price and location</li><li>• Clear, genuine property photos</li><li>• Honest property description</li><li>• Proof of ownership or authority ready</li></ul>
            </div>
          </aside>
        </div>

        {preview && (
          <section aria-live="polite" className="mt-8 rounded-3xl border border-gold bg-card p-6 shadow-soft sm:p-8">
            <div className="flex items-start gap-3"><CheckCircle2 className="mt-1 size-6 shrink-0 text-forest" /><div><p className="text-xs font-bold uppercase tracking-[0.14em] text-terracotta">Preview generated</p><h2 className="mt-1 font-display text-2xl text-charcoal">Review your property details</h2><p className="mt-2 text-sm text-muted-foreground">This is a local preview only. Nothing has been submitted to AbiaHome, saved to an account or sent to an administrator.</p></div></div>
            <div className="mt-5 grid gap-5 sm:grid-cols-[180px_1fr]">
              {photoUrl ? <img src={photoUrl} alt="Selected property" className="aspect-[4/3] w-full rounded-xl object-cover" /> : <div className="grid aspect-[4/3] place-items-center rounded-xl bg-secondary text-muted-foreground"><Camera className="size-8" /></div>}
              <div><h3 className="font-display text-2xl text-charcoal">{preview.title}</h3><p className="mt-1 text-sm text-muted-foreground">{preview.category} · {preview.area}, {preview.city}</p><p className="mt-3 text-xl font-bold text-forest">₦{Number(preview.price).toLocaleString("en-NG")}</p><p className="mt-3 text-sm leading-relaxed text-charcoal">{preview.description}</p><p className="mt-3 text-xs text-muted-foreground">{preview.propertyType || "Property type not specified"}{preview.bedrooms ? " · " + preview.bedrooms + " bedrooms" : ""}{preview.bathrooms ? " · " + preview.bathrooms + " bathrooms" : ""}{preview.size ? " · " + preview.size : ""}</p></div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3"><button type="button" onClick={() => setPreview(null)} className="rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white">Edit details</button><Link to="/" className="rounded-full border border-border px-5 py-3 text-sm font-semibold text-charcoal">Return to AbiaHome</Link></div>
          </section>
        )}
      </div>
    </main>
  );
}
