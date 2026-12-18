import { useRef, useState } from "react";
import { Check, Settings, X } from "lucide-react";

const themes = [
  ["modern-dark", "Modern Dark"],
  ["organic-calm", "Organic Calm"],
  ["soft-midnight", "Soft Midnight"],
  ["warm-linen", "Warm Linen"],
  ["rose-sand", "Rose Sand"],
  ["terracotta", "Terracotta"],
] as const;

export default function AppearanceSettings() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? "modern-dark");

  function selectTheme(id: string) {
    document.documentElement.dataset.theme = id;
    setTheme(id);
    try { localStorage.setItem("rebalance.theme", id); } catch { /* Appearance remains usable without storage. */ }
  }

  return (
    <>
      <button ref={trigger} className="icon-button" aria-label="Appearance settings" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <Settings size={22} aria-hidden="true" />
      </button>
      <dialog ref={dialog} className="appearance-dialog" aria-labelledby="appearance-title" onClose={() => trigger.current?.focus()} onClick={(event) => {
        if (event.target === dialog.current) {
          const bounds = dialog.current.getBoundingClientRect();
          if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.current.close();
        }
      }}>
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 id="appearance-title" className="text-xl font-semibold">Appearance</h2>
          <button className="icon-button" aria-label="Close appearance settings" onClick={() => dialog.current?.close()}><X size={22} aria-hidden="true" /></button>
        </div>
        <div role="group" aria-label="Theme" className="theme-options">
          {themes.map(([id, name]) => (
            <button key={id} className="theme-option" aria-pressed={theme === id} onClick={() => selectTheme(id)}>
              <span data-theme={id} className="theme-swatch" aria-hidden="true" />
              <span>{name}</span>
              {theme === id && <Check className="ml-auto" size={20} aria-label="Selected" />}
            </button>
          ))}
        </div>
      </dialog>
    </>
  );
}
