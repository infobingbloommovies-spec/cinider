import { useEffect, useState } from "react";
import { useTvSpatialNav } from "@/hooks/useTvSpatialNav";
import { publicAsset } from "@/lib/publicAsset";

export const TV_PREFS_EVENT = "cinider:tv:changed";

const read = <T,>(key: string, fallback: T): T => {
  try { const s = localStorage.getItem(`cinider:tv:${key}`); return s ? JSON.parse(s) : fallback; } catch { return fallback; }
};

const MINUTES: Record<string, number> = { "5 min": 5, "10 min": 10, "30 min": 30 };

/** Applies saved TV preferences (safe margins, remote focus, screensaver) to the whole app. */
const TvPrefsEffects = () => {
  const [v, setV] = useState(0);
  const [idle, setIdle] = useState(false);
  const [remote, setRemote] = useState(() => read("remote", true));
  useTvSpatialNav(remote);

  useEffect(() => {
    const bump = () => setV((n) => n + 1);
    window.addEventListener(TV_PREFS_EVENT, bump);
    window.addEventListener("storage", bump);
    return () => { window.removeEventListener(TV_PREFS_EVENT, bump); window.removeEventListener("storage", bump); };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("tv-overscan", read("overscan", false));
    const r = read("remote", true);
    root.classList.toggle("tv-remote", r);
    setRemote(r);
  }, [v]);

  useEffect(() => {
    const mins = MINUTES[read("screensaver", "10 min")];
    setIdle(false);
    if (!mins) return;
    let t = 0;
    const reset = () => { setIdle(false); window.clearTimeout(t); t = window.setTimeout(() => setIdle(true), mins * 60_000); };
    const evs = ["mousemove", "keydown", "pointerdown", "touchstart", "wheel"];
    evs.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    reset();
    return () => { window.clearTimeout(t); evs.forEach((e) => window.removeEventListener(e, reset)); };
  }, [v]);

  if (!idle) return null;
  return (
    <div className="fixed inset-0 z-[95] grid place-items-center bg-background/95 animate-fade-in" onClick={() => setIdle(false)}>
      <div className="flex flex-col items-center gap-4">
        <img src={publicAsset("logo-compact.png")} alt="Cinider" className="h-24 w-24 animate-pulse" />
        <p className="text-lg text-muted-foreground">Press any key to continue</p>
      </div>
    </div>
  );
};

export default TvPrefsEffects;
