import { useState, useEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, ChevronDown, Expand, Server, WifiOff } from "lucide-react";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import {
  DEFAULT_PLAYER_SOURCE,
  getEmbedUrl,
  PLAYER_SERVER_EVENT,
  PLAYER_SOURCE_OPTIONS,
  type PlayerSource,
} from "@/lib/playerServers";

const SOURCE_PREF_KEY = "cinider:player:source:v2";

// Legacy type kept so pages passing `serverId` still typecheck.
export type ServerId = "moviebox";

interface Props {
  tmdbId: string;
  type?: "movie" | "tv";
  season?: number;
  episode?: number;
  serverId?: ServerId;
  onServerChange?: (id: ServerId) => void;
  title?: string;
  year?: string;
  subtitle?: string;
  poster?: string | null;
  backdrop?: string | null;
  onBack?: () => void;
  /** Extra controls in the top bar, e.g. season/episode dropdowns. */
  extraControls?: ReactNode;
  onPrev?: () => void;
  onNext?: () => void;
  nextItem?: { title: string; poster?: string | null; subtitle?: string } | null;
}

/** Full-screen, TV-focused theater player with a floating top bar. */
const MoviePlayer = ({ tmdbId, type = "movie", season = 1, episode = 1, title, year, subtitle, onBack, extraControls, onNext, nextItem }: Props) => {
  const [source, setSource] = useState<PlayerSource>(() => {
    try {
      const saved = localStorage.getItem(SOURCE_PREF_KEY) as PlayerSource | null;
      if (saved && PLAYER_SOURCE_OPTIONS.some((s) => s.id === saved)) return saved;
    } catch { /* ignore */ }
    return DEFAULT_PLAYER_SOURCE;
  });
  const containerRef = useRef<HTMLDivElement>(null);
  const online = useOnlineStatus();
  const [serverVersion, setServerVersion] = useState(0);
  const [barVisible, setBarVisible] = useState(true);
  const hideTimer = useRef<number>();

  const pickSource = (id: PlayerSource) => {
    setSource(id);
    try { localStorage.setItem(SOURCE_PREF_KEY, id); } catch { /* ignore */ }
  };

  useEffect(() => {
    const refresh = () => setServerVersion((v) => v + 1);
    window.addEventListener(PLAYER_SERVER_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(PLAYER_SERVER_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const wake = () => {
    setBarVisible(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setBarVisible(false), 5000);
  };

  useEffect(() => {
    wake();
    const onKey = (e: KeyboardEvent) => {
      wake();
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT")) return;
      if (e.key === "f" || e.key === "F") toggleFullscreen();
      else if ((e.key === "Backspace" || e.key === "BrowserBack") && onBack && !document.fullscreenElement) { e.preventDefault(); onBack(); }
    };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); window.clearTimeout(hideTimer.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onBack]);

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) await el.requestFullscreen?.();
      else await document.exitFullscreen?.();
    } catch { /* not permitted */ }
  };

  const url = getEmbedUrl(source, type, tmdbId, season, episode);

  return (
    <div
      ref={containerRef}
      onMouseMove={wake}
      onTouchStart={wake}
      onFocusCapture={wake}
      className="relative h-[100dvh] w-full overflow-hidden bg-black"
    >
      {!online ? (
        <div className="grid h-full place-items-center text-center">
          <div className="space-y-2">
            <WifiOff className="mx-auto h-10 w-10 text-foreground/70" />
            <p className="text-lg font-semibold text-foreground">You're offline</p>
            <p className="text-sm text-muted-foreground">Connect to the internet to watch.</p>
          </div>
        </div>
      ) : (
        <iframe
          key={`${url}-${serverVersion}`}
          src={url}
          title={title ? `Watch ${title}` : "Cinider player"}
          className="absolute inset-0 h-full w-full border-0 bg-black"
          allow="autoplay; fullscreen; encrypted-media; picture-in-picture; clipboard-write"
          allowFullScreen
          referrerPolicy="origin"
        />
      )}

      {/* Floating top bar */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-background/95 via-background/50 to-transparent pb-10 transition-opacity duration-300 ${barVisible ? "opacity-100" : "opacity-0 hover:opacity-100 focus-within:opacity-100"}`}
      >
        <div className="pointer-events-auto flex flex-wrap items-center gap-3 px-3 pt-[calc(0.75rem+env(safe-area-inset-top))] sm:px-8 sm:pt-6">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-foreground/90 outline-none transition hover:scale-110 hover:bg-foreground/10 focus-visible:ring-4 focus-visible:ring-primary sm:h-14 sm:w-14"
            >
              <ArrowLeft className="h-6 w-6 sm:h-8 sm:w-8" />
            </button>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <h1 className="truncate text-lg font-bold text-foreground sm:text-2xl lg:text-3xl">{title || "Watch"}</h1>
              {year && <span className="shrink-0 rounded-full border border-foreground/15 bg-foreground/5 px-2.5 py-0.5 text-xs font-medium text-foreground/70 sm:text-sm">{year}</span>}
            </div>
            {subtitle && <p className="truncate text-sm text-foreground/70 sm:text-base">{subtitle}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {extraControls}
            <label className="relative">
              <span className="sr-only">Server</span>
              <Server className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/70" />
              <select
                value={source}
                onChange={(e) => pickSource(e.target.value as PlayerSource)}
                className="h-11 appearance-none rounded-full border border-foreground/15 bg-background/70 pl-9 pr-9 text-sm font-semibold text-foreground outline-none backdrop-blur focus-visible:ring-4 focus-visible:ring-primary sm:h-12 sm:text-base"
              >
                {PLAYER_SOURCE_OPTIONS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/70" />
            </label>
            <button
              onClick={toggleFullscreen}
              aria-label="Fullscreen"
              className="grid h-11 w-11 place-items-center rounded-full border border-foreground/15 bg-background/70 text-foreground outline-none focus-visible:ring-4 focus-visible:ring-primary sm:h-12 sm:w-12"
            >
              <Expand className="h-5 w-5" />
            </button>
            {nextItem && onNext && (
              <button
                onClick={onNext}
                className="h-11 rounded-full bg-primary px-4 text-sm font-bold text-primary-foreground outline-none focus-visible:ring-4 focus-visible:ring-ring sm:h-12 sm:text-base"
              >
                Next: {nextItem.subtitle || nextItem.title}
              </button>
            )}
            <span className="ml-1 hidden select-none text-2xl font-black text-foreground/90 sm:inline">Cinider<span className="text-primary">.</span></span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MoviePlayer;
