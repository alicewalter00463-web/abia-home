import { inputClass } from "@/components/site/AuthShell";

export const FEES = [
  { key: "agency_fee", label: "Agency fee", required: true },
  { key: "legal_fee", label: "Legal fee", required: true },
  { key: "caution_fee", label: "Caution fee (if applicable)", required: false },
  { key: "inspection_fee", label: "Inspection fee", required: true },
] as const;

type Fees = Partial<Record<(typeof FEES)[number]["key"], number | null>>;

export function feesFrom(data: FormData) {
  const read = (key: string) => {
    const value = String(data.get(key) ?? "").trim();
    return value === "" ? null : Number(value);
  };
  return {
    agency_fee: read("agency_fee"),
    legal_fee: read("legal_fee"),
    caution_fee: read("caution_fee"),
    inspection_fee: read("inspection_fee"),
  };
}

export function FeeInputs({ values }: { values?: Fees }) {
  return (
    <>
      <p className="text-sm">Enter 0 where there is no fee.</p>
      {FEES.map((f) => (
        <label key={f.key} className="block text-sm font-semibold">
          {f.label} (₦)
          <input name={f.key} type="number" min="0" required={f.required} defaultValue={values?.[f.key] ?? ""} className={inputClass} />
        </label>
      ))}
    </>
  );
}

export function FeeList({ values, price }: { values: Fees; price?: number }) {
  // A total is shown only when the fees that make it up have been disclosed.
  const total =
    price != null && values.agency_fee != null && values.legal_fee != null
      ? Number(price) + Number(values.agency_fee) + Number(values.legal_fee) + Number(values.caution_fee ?? 0)
      : null;
  return (
    <dl className="text-sm">
      {FEES.map((f) => {
        const amount = values[f.key];
        if (amount == null && !f.required) return null;
        return (
          <div key={f.key} className="flex justify-between gap-2">
            <dt>{f.label.replace(" (if applicable)", "")}</dt>
            <dd className="font-semibold">
              {amount == null ? "Not disclosed" : Number(amount) === 0 ? "None" : `₦${Number(amount).toLocaleString()}`}
            </dd>
          </div>
        );
      })}
      {total != null && (
        <div className="mt-2 flex justify-between gap-2 rounded-xl bg-secondary p-2 font-bold">
          <dt>Total move-in cost</dt>
          <dd>₦{total.toLocaleString()}</dd>
        </div>
      )}
    </dl>
  );
}
