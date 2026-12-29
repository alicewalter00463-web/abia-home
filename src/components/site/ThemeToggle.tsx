import { useEffect, useState } from "react";

function savedTheme() {
  try {
    return localStorage.getItem("theme") === "dark";
  } catch {
    return false;
  }
}

export function ThemeToggle() {
  const [dark, setDark] = useState(savedTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      // Storage can be blocked. The choice then lasts for this visit only.
    }
  }, [dark]);

  return (
    <button
      type="button"
      onClick={() => setDark(!dark)}
      aria-label={dark ? "Use light mode" : "Use dark mode"}
      className="fixed bottom-4 right-4 z-50 h-12 w-12 rounded-full border border-border bg-card text-xl shadow-lg"
    >
      {dark ? "☀️" : "🌙"}
    </button>
  );
}
