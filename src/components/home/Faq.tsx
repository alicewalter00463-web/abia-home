const QUESTIONS = [
  ["Do I need an account to search?", "No. Anyone can browse and filter properties. You need a free account to save one or request a viewing."],
  ["What does approval mean?", "An administrator reviewed the listing before it appeared. It is not proof of ownership or condition, so always inspect first."],
  ["What does “Identity checked” mean?", "An administrator saw the lister's ID in person. It does not prove they own the property."],
  ["What fees should I expect?", "Each listing shows its agency, legal, caution and inspection fees where the lister has disclosed them."],
  ["What if a listing looks fake?", "Tap “Report this property”. Signed-in users can follow the complaint under My account."],
] as const;

export function Faq() {
  return (
    <section id="faq" className="py-16">
      <div className="container-page max-w-3xl space-y-3">
        <h2 className="font-display text-4xl font-semibold">Clear answers before you start</h2>
        {QUESTIONS.map(([question, answer]) => (
          <details key={question} className="rounded-2xl border border-border bg-card p-4">
            <summary className="cursor-pointer font-semibold">{question}</summary>
            <p className="mt-2 text-sm">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
