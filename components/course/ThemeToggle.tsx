"use client";

import { useSyncExternalStore } from "react";

type Mode = "system" | "light" | "dark";

function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}
const getSnapshot = (): Mode => {
  const t = document.documentElement.getAttribute("data-theme");
  return t === "light" || t === "dark" ? t : "system";
};
const getServerSnapshot = (): Mode => "system";

export function ThemeToggle() {
  const mode = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const apply = (m: Mode) => {
    if (m === "system") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", m);
    try {
      if (m === "system") localStorage.removeItem("wa-theme");
      else localStorage.setItem("wa-theme", m);
    } catch {}
  };

  const next: Mode = mode === "system" ? "dark" : mode === "dark" ? "light" : "system";
  const label = mode === "system" ? "System" : mode === "dark" ? "Dunkel" : "Hell";

  return (
    <button
      type="button"
      onClick={() => apply(next)}
      className="rounded-md px-2.5 py-1.5 text-fg-2 hover:bg-surface-2 hover:text-fg"
      aria-label={`Farbschema: ${label}. Klicken zum Wechseln.`}
      title="Farbschema wechseln"
    >
      {label}
    </button>
  );
}
