import { useState, useEffect, useRef } from "react";
import { Expand, WifiOff, CloudDownload } from "lucide-react";
import { Link } from "react-router-dom";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { isDownloaded } from "@/lib/offlineDownloads";
import DownloadButton from "@/components/DownloadButton";
import { getSetting } from "@/hooks/useSettings";

const SOURCE_PREF_KEY = "cinider:player:source";

// Kept as a legacy type so existing pages that pass `serverId`/`onServerChange`
// still typecheck. The value is ignored — sources are picked in the toolbar.
export type ServerId = "moviebox";

type PlayerSource = "cinesrc" | "vidcore" | "vidnest" | "vidlink" | "vidsrc" | "vidgod" | "filmu" | "vidbolt";

type UrlFn = (t: "movie" | "tv", id: string, s: number, e: number) => string;
const SOURCE_DEFS: Record<PlayerSource, { name: string; url: UrlFn }> = {
  cinesrc: { name: "Nova", url: (t, id, s, e) => t === "movie" ? `https://cinesrc.st/embed/movie/${id}` : `https://cinesrc.st/embed/tv/${id}/${s}/${e}` },
  vidcore: { name: "Crimson", url: (t, id, s, e) => t === "movie" ? `https://vidcore.io/embed/movie/${id}` : `https://vidcore.io/embed/tv/${id}/${s}/${e}` },
  vidnest: { name: "Helix", url: (t, id, s, e) => t === "movie" ? `https://vidnest.fun/movie/${id}` : `https://vidnest.fun/tv/${id}/${s}/${e}` },
  vidlink: { name: "Astra", url: (t, id, s, e) => t === "movie" ? `https://vidlink.pro/movie/${id}` : `https://vidlink.pro/tv/${id}/${s}/${e}` },
  vidsrc: { name: "Ironclad", url: (t, id, s, e) => t === "movie" ? `https://vidsrcme.ru/embed/movie?tmdb=${id}` : `https://vidsrcme.ru/embed/tv?tmdb=${id}&season=${s}&episode=${e}` },
  vidgod: { name: "Vale", url: (t, id, s, e) => t === "movie" ? `https://vidgod.site/movie/${id}` : `https://vidgod.site/tv/${id}/${s}/${e}` },
  filmu: { name: "Lumen", url: (t, id, s, e) => t === "movie" ? `https://embed.filmu.in/movie/${id}` : `https://embed.filmu.in/tv/${id}/${s}/${e}` },
  vidbolt: { name: "Cipher", url: (t, id, s, e) => t === "movie" ? `https://vidbolt.xyz/movie/${id}?theme=9b5cff` : `https://vidbolt.xyz/tv/${id}/${s}/${e}?theme=9b5cff` },
};

const SOURCES: { id: PlayerSource; label: string }[] = (Object.keys(SOURCE_DEFS) as PlayerSource[]).map((id) => ({
  id,
  label: SOURCE_DEFS[id].name,
}));

function embedUrl(source: PlayerSource, type: "movie" | "tv", tmdbId: string, season: number, episode: number) {
  return (SOURCE_DEFS[source] ?? SOURCE_DEFS.cinesrc).url(type, tmdbId, season, episode);
}

interface Props {
  tmdbId: string;
  type?: "movie" | "tv";
  season?: number;
  episode?: number;
  serverId?: ServerId;
  onServerChange?: (id: ServerId) => void;
  title?: string;
  year?: string;
  poster?: string | null;
  backdrop?: string | null;
  onPrev?: () => void;
  onNext?: () => void;
  nextItem?: { title: string; poster?: string | null; subtitle?: string } | null;
}

const MoviePlayer = ({
  tmdbId,
  type = "movie",
  season = 1,
  episode = 1,
  title,
  year,
  poster,
  backdrop,
  onNext,
  nextItem,
}: Props) => {
  const [source, setSource] = useState<PlayerSource>(() => {
    try {
      const saved = localStorage.getItem(SOURCE_PREF_KEY) as PlayerSource | null;
      if (saved && SOURCES.some((s) => s.id === saved)) return saved;
    } catch {
      /* ignore */
    }
    return "cinesrc";
  });
  const containerRef = useRef<HTMLDivElement>(null);
  const online = useOnlineStatus();
  const [savedOffline, setSavedOffline] = useState(false);

  const pickSource = (id: PlayerSource) => {
    setSource(id);
    try {
      localStorage.setItem(SOURCE_PREF_KEY, id);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    let active = true;
    isDownloaded(`${type}-${tmdbId}`).then((d) => {
      if (active) setSavedOffline(d);
    });
    return () => {
      active = false;
    };
  }, [type, tmdbId]);

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen?.();
        try {
          const orientation = (screen as any).orientation;
          if (orientation && typeof orientation.lock === "function") {
            await orientation.lock("landscape").catch(() => {});
          }
        } catch {
          /* ignore */
        }
      } else {
        try {
          (screen as any).orientation?.unlock?.();
        } catch {
          /* ignore */
        }
        await document.exitFullscreen?.();
      }
    } catch {
      /* fullscreen not permitted */
    }
  };

  // Keyboard shortcuts: F fullscreen, Esc exit.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === "Escape" && document.fullscreenElement) {
        document.exitFullscreen?.();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!online && !savedOffline) {
    return (
      <div className="w-full bg-background">
        <div className="relative w-full aspect-video overflow-hidden flex flex-col items-center justify-center gap-3 px-6 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-foreground/5">
            <WifiOff className="h-6 w-6 text-foreground/70" />
          </div>
          <p className="text-foreground text-sm font-semibold">You're offline</p>
          <p className="text-muted-foreground text-xs max-w-xs leading-relaxed">
            Connect to the internet to stream this title — or download movies while
            online to watch them anytime, even offline.
          </p>
          <Link
            to="/my-downloads"
            className="mt-1 inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-[11px] font-semibold text-primary-foreground bg-primary"
          >
            <CloudDownload className="h-3.5 w-3.5" /> Go to Downloads
          </Link>
        </div>
      </div>
    );
  }

  const url = embedUrl(source, type, tmdbId, season, episode);

  return (
    <div className="w-full bg-background">
      <div
        ref={containerRef}
        tabIndex={0}
        data-tv-focus="true"
        data-tv-zone="player"
        aria-label={title ? `${title} video player` : "Video player"}
        className="relative w-full aspect-video overflow-hidden bb-player-shell outline-none bg-black transition focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        style={{ contain: "layout paint" }}
      >
        {/* Embedded player — not sandboxed so the provider's own player,
            fullscreen and DRM/HLS scripts work fully. Redirects and pop-unders
            are still blocked by the global window.open guard in index.html. */}
        <iframe
          key={url}
          src={url}
          title={title ? `Watch ${title}` : "Cinider player"}
          className="absolute inset-0 w-full h-full border-0 bg-black"
          allow="autoplay; fullscreen; encrypted-media; picture-in-picture; clipboard-write"
          allowFullScreen
          referrerPolicy="origin"
        />
      </div>

      {/* Toolbar: source switcher + download + fullscreen */}
      <div className="flex items-center gap-2 px-3 py-1.5 bg-background border-t border-border/60 flex-wrap">
        <div className="flex items-center gap-1.5">
          {SOURCES.map((s) => (
            <button
              key={s.id}
              onClick={() => pickSource(s.id)}
              data-tv-focus="true"
              className={`h-8 sm:h-9 px-2.5 sm:px-3 rounded-md text-[11px] sm:text-[12px] font-semibold border outline-none transition focus-visible:ring-4 focus-visible:ring-ring/50 focus-visible:scale-105 ${
                source === s.id
                  ? "bg-primary text-primary-foreground border-primary"
                  : "text-foreground border-border/60 hover:bg-foreground/10"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5 ml-auto">
          {title && (
            <DownloadButton
              size="sm"
              type={type}
              tmdbId={tmdbId}
              title={title}
              year={year}
              poster={poster}
              backdrop={backdrop}
              season={type === "tv" ? season : undefined}
              episode={type === "tv" ? episode : undefined}
            />
          )}
          <button
            onClick={toggleFullscreen}
            title="Fullscreen (F)"
            aria-label="Fullscreen"
            data-tv-focus="true"
            className="grid place-items-center h-9 w-9 rounded-md text-foreground hover:bg-foreground/10 border border-border/60 outline-none transition focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-ring/50 focus-visible:scale-105"
          >
            <Expand className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {nextItem && onNext && (
        <UpNextRow item={nextItem} onNext={onNext} autoplay={getSetting("autoplay")} />
      )}
    </div>
  );
};

const UpNextRow = ({
  item,
  onNext,
}: {
  item: { title: string; poster?: string | null; subtitle?: string };
  onNext: () => void;
  autoplay: boolean;
}) => (
  <button
    onClick={onNext}
    data-tv-focus="true"
    className="w-full flex items-center gap-2 px-3 py-2 text-left border-t border-border/60 hover:bg-foreground/5 outline-none transition focus-visible:bg-primary/10 focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-ring/50"
  >
    {item.poster && (
      <img src={item.poster} alt="" loading="lazy" className="w-8 h-12 rounded object-cover flex-shrink-0" />
    )}
    <span className="min-w-0 flex-1">
      <span className="block text-[9px] font-bold uppercase tracking-wider text-primary">Up Next</span>
      <span className="block text-[11.5px] font-semibold text-foreground truncate">{item.title}</span>
      {item.subtitle && (
        <span className="block text-[9.5px] text-muted-foreground truncate">{item.subtitle}</span>
      )}
    </span>
  </button>
);

export default MoviePlayer;
