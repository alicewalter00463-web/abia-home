import { Link } from "@tanstack/react-router";
import { Handshake, Home, KeyRound } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Steps } from "@/components/site/Application";
import { inputClass } from "@/components/site/AuthShell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const ROLES = [
  { value: "seeker", label: "Client", icon: Home, title: "I am looking for a home", note: "Active after email confirmation", text: "Search homes, see move-in costs, save favourites and request viewings.", action: "Continue as Client" },
  { value: "agent", label: "Agent", icon: Handshake, title: "I help people find homes", note: "Verification required before listings go live", text: "Connect with serious house seekers in your operating area.", action: "Apply as an Agent" },
  { value: "landlord", label: "Landlord", icon: KeyRound, title: "I own a property to rent out", note: "Ownership verification required", text: "Reach house seekers directly.", action: "Apply as a Landlord" },
] as const;

const AREAS = ["Ehimiri", "World Bank Estate", "GRA", "Ubakala", "Other"];

export function SignUpForm() {
  const [role, setRole] = useState<(typeof ROLES)[number]["value"]>("seeker");
  const [areas, setAreas] = useState<string[]>([]);
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const lister = role !== "seeker";
  const [step, setStep] = useState<1 | 2>(1);
  const [sent, setSent] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const phone = text("phone").replace(/\s/g, "").replace(/^0/, "");
    if (lister && !/^[0-9]{10}$/.test(phone)) return setMessage("Enter a 10-digit number after +234.");
    setBusy(true);
    const { error } = await supabase.auth.signUp({
      email: text("email"),
      password: String(data.get("password")),
      options: {
        emailRedirectTo: window.location.origin + import.meta.env.BASE_URL + "login",
        data: {
          full_name: text("name"),
          ...(lister
            ? { office: text("office"), id_type: text("id_type"), updates: data.get("updates") ? "yes" : "no", apply_as: role, phone: `+234${phone}`, business: text("business"), experience: text("experience"), areas: areas.join(", ") }
            : {}),
        },
      },
    });
    setBusy(false);
    if (error) return setMessage(error.message);
    return setSent(text("name").split(" ")[0] ?? "");
  }

  if (sent) {
    return (
      <div className="space-y-4">
        {role === "seeker" ? (
          <h2 className="font-display text-2xl font-semibold">Welcome to AbiaHome, {sent}.</h2>
        ) : (
          <Steps role={role} />
        )}
        <p className="rounded-xl bg-secondary p-3 text-sm font-semibold">
          Check your email and confirm your account{lister ? ", then sign in to upload your ID." : "."}
        </p>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div className="space-y-3">
        {ROLES.map(({ value, label, icon: Icon, title, note, text }) => (
          <button
            key={value}
            type="button"
            aria-pressed={role === value}
            onClick={() => setRole(value)}
            className={`flex w-full items-start gap-3 rounded-2xl border-2 p-4 text-left ${role === value ? "border-forest bg-secondary" : "border-border"}`}
          >
            <span className={`rounded-xl p-3 ${role === value ? "bg-forest text-on-dark" : "bg-secondary text-forest"}`}>
              <Icon className="h-6 w-6" />
            </span>
            <span className="flex-1 space-y-1">
              <span className="block text-xs font-bold uppercase text-terracotta">{label}</span>
              <span className="inline-block rounded-full bg-muted px-2 py-1 text-xs font-semibold">{note}</span>
              <span className="block text-lg font-bold">{title}</span>
              <span className="block text-sm text-muted-foreground">{text}</span>
            </span>
            <span aria-hidden className="text-xl text-forest">{role === value ? "●" : "○"}</span>
          </button>
        ))}
        <div className="sticky bottom-0 bg-card py-3">
          <Button type="button" variant="forest" size="xl" className="w-full" onClick={() => setStep(2)}>
            {ROLES.find((r) => r.value === role)?.action} →
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <button type="button" className="text-sm font-semibold text-forest" onClick={() => setStep(1)}>
        ← Change account type
      </button>
      <input name="name" aria-label="Full name" placeholder="Full name" autoComplete="name" className={inputClass} required />
      <input name="email" type="email" aria-label="Email" placeholder="Email address" autoComplete="email" className={inputClass} required />
      <input name="password" type={show ? "text" : "password"} aria-label="Password" placeholder="Create password" autoComplete="new-password" minLength={8} pattern="(?=.*[0-9]).{8,}" title="At least 8 characters with a number" className={inputClass} required />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
        Show password (8+ characters with a number)
      </label>
      {lister && (
        <>
          <label className="block text-sm font-semibold">
            Phone / WhatsApp number
            <span className="flex items-center gap-2">
              <span>+234</span>
              <input name="phone" type="tel" placeholder="803 456 7890" className={inputClass} required />
            </span>
          </label>
          <input name="business" aria-label="Business name" placeholder="Agency or business name (optional)" maxLength={100} className={inputClass} />
          <select name="experience" aria-label="Years of experience" className={inputClass}>
            <option value="Under 1 year">Under 1 year of experience</option>
            <option value="1-3 years">1–3 years</option>
            <option value="4-10 years">4–10 years</option>
            <option value="Over 10 years">Over 10 years</option>
          </select>
          <p className="text-sm font-semibold">Main areas</p>
          <div className="flex flex-wrap gap-2">
            {AREAS.map((a) => (
              <Button
                key={a}
                type="button"
                size="sm"
                variant={areas.includes(a) ? "forest" : "outline-forest"}
                aria-pressed={areas.includes(a)}
                onClick={() => setAreas(areas.includes(a) ? areas.filter((x) => x !== a) : [...areas, a])}
              >
                {a}
              </Button>
            ))}
          </div>
        </>
      )}
      {lister && (
        <>
          <input name="office" aria-label="Office address" placeholder="Office address or usual base in Umuahia" maxLength={200} className={inputClass} required />
          <label className="block text-sm font-semibold">
            Government-issued ID type
            <select name="id_type" className={inputClass}>
              <option>NIN slip/card</option>
              <option>Voter's card</option>
              <option>Driver's licence</option>
              <option>International passport</option>
            </select>
          </label>
          <p className="text-sm">You upload the ID after confirming your email.</p>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" required /> I agree to list only real homes, state all fees upfront, and accept removal if I post a fake listing.
          </label>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" name="updates" /> Send me WhatsApp updates about new homes and inspections
          </label>
        </>
      )}
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" required /> I agree to the Terms of Use and privacy notice below.
      </label>
      <p className="text-sm">
        By creating an account you accept our <Link to="/terms" className="underline">Terms of Use</Link> and{" "}
        <Link to="/privacy" className="underline">privacy notice</Link>.
      </p>
      <Button type="submit" variant="forest" size="xl" className="w-full" disabled={busy}>
        {busy ? "Please wait…" : lister ? "Submit application" : "Create account"}
      </Button>
      {message && <p role="status" className="text-sm">{message}</p>}
    </form>
  );
}
