import { useEffect } from "react";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([type=hidden]):not([disabled]), select, textarea, iframe:not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])';
const DIRS: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };

const visible = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  const s = getComputedStyle(el);
  return s.visibility !== "hidden" && s.display !== "none";
};

/** Global remote control: arrows move focus spatially, Enter selects, Escape/Backspace goes back. */
export function useTvSpatialNav(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    let lastDpad = 0;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const active = document.activeElement as HTMLElement | null;
      const typing = !!active && (active.tagName === "TEXTAREA" || (active.tagName === "INPUT" && !["checkbox", "radio", "range", "button"].includes((active as HTMLInputElement).type)) || active.isContentEditable);

      if (e.key === "Escape" || (e.key === "Backspace" && !typing) || e.key === "GoBack" || e.key === "BrowserBack") {
        if (document.fullscreenElement) return;
        e.preventDefault();
        if (window.history.state?.idx > 0) window.history.back();
        else window.dispatchEvent(new CustomEvent("cinider:exit-confirm"));
        return;
      }

      const dir = DIRS[e.key];
      if (!dir) return;
      const now = Date.now();
      if (now - lastDpad < 60) {
        e.preventDefault();
        return;
      }
      lastDpad = now;
      if (typing && dir[0] !== 0) return; // let left/right move the text cursor

      // Scope to the top-most overlay when one is open (dialogs, profile picker, onboarding).
      const overlays = Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"], .fixed.inset-0')).filter(visible);
      const scope: ParentNode = overlays.find((o) => o.querySelector(FOCUSABLE)) && overlays.length ? overlays[overlays.length - 1] : document;
      const items = Array.from(scope.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el !== active && visible(el));
      if (!items.length) return;

      if (!active || active === document.body || !scope.contains(active)) {
        e.preventDefault();
        items[0].focus();
        return;
      }

      const a = active.getBoundingClientRect();
      const ax = a.left + a.width / 2, ay = a.top + a.height / 2;
      let best: HTMLElement | null = null, bestScore = Infinity;
      for (const el of items) {
        const r = el.getBoundingClientRect();
        const bx = r.left + r.width / 2, by = r.top + r.height / 2;
        const dx = bx - ax, dy = by - ay;
        const main = dx * dir[0] + dy * dir[1];
        if (main <= 4) continue;
        const cross = Math.abs(dir[0] ? dy : dx);
        const score = main + cross * 2.5;
        if (score < bestScore) { bestScore = score; best = el; }
      }
      if (best) {
        e.preventDefault();
        best.focus({ preventScroll: true });
        best.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "auto" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled]);
}
