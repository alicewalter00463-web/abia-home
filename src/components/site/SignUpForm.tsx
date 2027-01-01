import { Link } from "@tanstack/react-router";
import { Handshake, Home, KeyRound } from "lucide-react";
import { useState, type FormEvent } from "react";

import { inputClass } from "@/components/site/AuthShell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const ROLES = [
  { value: "seeker", icon: Home, title: "I am looking for a home", note: "Active after you confirm your email" },
  { value: "agent", icon: Handshake, title: "I help people find homes", note: "Approval needed before you can list" },
  { value: "landlord", icon: KeyRound, title: "I own a property to rent out", note: "Approval needed before you can list" },
] as const;

const AREAS = ["Ehimiri", "World Bank Estate", "GRA", "Ubakala", "Other"];

export function SignUpForm() {
  const [role, setRole] = useState<(typeof ROLES)[number]["value"]>("seeker");
  const [areas, setAreas] = useState<string[]>([]);
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const lister = role !== "seeker";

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
            ? { apply_as: role, phone: `+234${phone}`, business: text("business"), experience: text("experience"), areas: areas.join(", ") }
            : {}),
        },
      },
    });
    setBusy(false);
    return setMessage(error ? error.message : "Check your email to confirm your account.");
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-3">
        {ROLES.map(({ value, icon: Icon, title, note }) => (
          <button
            key={value}
            type="button"
            aria-pressed={role === value}
            onClick={() => setRole(value)}
            className={`flex w-full items-center gap-3 rounded-2xl border-2 p-4 text-left ${role === value ? "border-forest bg-secondary" : "border-border"}`}
          >
            <Icon className="h-8 w-8 shrink-0 text-terracotta" />
            <span>
              <span className="block font-semibold">{title}</span>
              <span className="block text-xs text-muted-foreground">{note}</span>
            </span>
          </button>
        ))}
      </div>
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
