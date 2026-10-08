import { useState, useEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, ChevronDown, Expand, Server, WifiOff } from "lucide-react";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import BrandLogo from "@/components/BrandLogo";
import {
  DEFAULT_PLAYER_SOURCE,
  getEmbedUrl,
  PLAYER_SERVER_EVENT,
  PLAYER_SOURCE_OPTIONS,
  PLAYER_SERVERS,
  isRedirectBlockOn,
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
  const srcIndex = PLAYER_SOURCE_OPTIONS.findIndex((s) => s.id === source);
  const nextSource = PLAYER_SOURCE_OPTIONS[(srcIndex + 1) % PLAYER_SOURCE_OPTIONS.length];

  // Server failure detection: if the embed doesn't load within 12s, show fallback.
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const loadedRef = useRef(false);
  useEffect(() => { loadedRef.current = loaded; }, [loaded]);
  useEffect(() => {
    setLoaded(false);
    loadedRef.current = false;
    setFailed(false);
    const t = window.setTimeout(() => { if (!loadedRef.current) setFailed(true); }, 12000);
    return () => window.clearTimeout(t);
  }, [url, serverVersion]);
  useEffect(() => { if (loaded) setFailed(false); }, [loaded]);

  // Fullscreen landing prompt (browsers require a tap to go fullscreen).
  const [showFsPrompt, setShowFsPrompt] = useState(true);
  useEffect(() => {
    const t = window.setTimeout(() => setShowFsPrompt(false), 8000);
    return () => window.clearTimeout(t);
  }, [tmdbId]);

  // Auto-play next: listen for "ended" messages some embeds send.
  const [countdown, setCountdown] = useState<number | null>(null);
  useEffect(() => {
    if (!onNext) return;
    try { if (JSON.parse(localStorage.getItem("app_settings") || "{}").autoplay === false) return; } catch { /* ignore */ }
    const onMsg = (e: MessageEvent) => {
      let d: any = e.data;
      if (typeof d === "string") { try { d = JSON.parse(d); } catch { /* keep string */ } }
      const s = JSON.stringify(d ?? "").toLowerCase();
      if (s.includes("ended") || s.includes("complete")) setCountdown((c) => c ?? 10);
      const cur = d?.data?.currentTime ?? d?.currentTime;
      const dur = d?.data?.duration ?? d?.duration;
      if (typeof cur === "number" && typeof dur === "number" && dur > 60 && dur - cur < 15) setCountdown((c) => c ?? 10);
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [onNext]);
  useEffect(() => { setCountdown(null); }, [tmdbId, season, episode]);
  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) { setCountdown(null); onNext?.(); return; }
    const t = window.setTimeout(() => setCountdown((c) => (c === null ? null : c - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [countdown, onNext]);

  const switchToNext = () => pickSource(nextSource.id as PlayerSource);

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
          {...(PLAYER_SERVERS[source].protected && isRedirectBlockOn() ? { sandbox: "allow-scripts allow-same-origin allow-forms allow-presentation" } : {})}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}

      {online && failed && (
        <div className="absolute inset-0 z-30 grid place-items-center bg-background/95 p-6 text-center">
          <div className="max-w-xl space-y-5">
            <BrandLogo size={84} wordmarkSize="lg" />
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">This server isn't responding</h2>
            <p className="text-base text-muted-foreground sm:text-lg">Don't worry — Cinider has more servers. Try the next one.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <button autoFocus onClick={switchToNext} className="h-12 rounded-full bg-primary px-6 text-base font-bold text-primary-foreground outline-none focus-visible:ring-4 focus-visible:ring-ring">
                Try {nextSource.label}
              </button>
              <button onClick={() => setFailed(false)} className="h-12 rounded-full border border-foreground/20 px-6 text-base font-semibold text-foreground outline-none focus-visible:ring-4 focus-visible:ring-primary">
                Keep waiting
              </button>
            </div>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              {PLAYER_SOURCE_OPTIONS.filter((s) => s.id !== source).map((s) => (
                <button key={s.id} onClick={() => pickSource(s.id as PlayerSource)} className="h-10 rounded-full border border-foreground/15 bg-foreground/5 px-4 text-sm font-medium text-foreground outline-none focus-visible:ring-4 focus-visible:ring-primary">
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showFsPrompt && !failed && online && (
        <button
          onClick={() => { setShowFsPrompt(false); toggleFullscreen(); }}
          className="absolute bottom-8 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-full bg-primary px-7 py-4 text-lg font-bold text-primary-foreground shadow-2xl outline-none focus-visible:ring-4 focus-visible:ring-ring"
        >
          <Expand className="h-6 w-6" /> Watch Fullscreen
        </button>
      )}

      {countdown !== null && nextItem && (
        <div className="absolute bottom-8 right-6 z-30 w-80 space-y-3 rounded-2xl border border-foreground/15 bg-background/95 p-5 shadow-2xl">
          <p className="text-sm text-muted-foreground">Up next in {countdown}s</p>
          <p className="truncate text-lg font-bold text-foreground">{nextItem.subtitle ? `${nextItem.subtitle} · ` : ""}{nextItem.title}</p>
          <div className="flex gap-2">
            <button autoFocus onClick={() => { setCountdown(null); onNext?.(); }} className="h-11 flex-1 rounded-full bg-primary font-bold text-primary-foreground outline-none focus-visible:ring-4 focus-visible:ring-ring">Play now</button>
            <button onClick={() => setCountdown(null)} className="h-11 flex-1 rounded-full border border-foreground/20 font-semibold text-foreground outline-none focus-visible:ring-4 focus-visible:ring-primary">Cancel</button>
          </div>
        </div>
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
              onClick={() => setFailed(true)}
              className="h-11 rounded-full border border-foreground/15 bg-background/70 px-4 text-sm font-semibold text-foreground outline-none focus-visible:ring-4 focus-visible:ring-primary sm:h-12"
            >
              Not working?
            </button>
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
