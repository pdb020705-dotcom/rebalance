import { useEffect } from "react";
import mark from "../assets/rebalance-mark.svg?raw";

// The same small vector supplies the header mark and the active theme's favicon.
export default function BrandMark() {
  useEffect(() => {
    const root = document.documentElement;
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!icon) return;
    const original = icon.getAttribute("href") ?? "/favicon.svg";
    function updateIcon() {
      const color = getComputedStyle(root).getPropertyValue("--brand").trim();
      icon!.href = `data:image/svg+xml,${encodeURIComponent(mark.replace("currentColor", color))}`;
    }
    updateIcon();
    const observer = new MutationObserver(updateIcon);
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => { observer.disconnect(); icon.setAttribute("href", original); };
  }, []);

  return <span className="brand-mark" aria-hidden="true" dangerouslySetInnerHTML={{ __html: mark }} />;
}
