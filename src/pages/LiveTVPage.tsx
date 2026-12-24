import { useEffect, useMemo, useRef, useState } from "react";
import Hls from "hls.js";
import { Plus, Trash2, ChevronLeft, Tv, X } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";
import { fetchIptvChannels, type IptvChannel } from "@/lib/iptv";

// ---- Unified player: HLS for IPTV, iframe embed for YouTube live ----
const LiveChannelPlayer = ({ channel }: { channel: IptvChannel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [error, setError] = useState<string>("");
  const isYouTube = channel.kind === "youtube";

  // Play streams directly (no backend proxy needed).
  const proxyUrl = useMemo(() => (isYouTube ? "" : channel.url), [channel.url, isYouTube]);

  useEffect(() => {
    if (isYouTube) return;
    const v = videoRef.current;
    if (!v || !proxyUrl) return;
    setError("");
    hlsRef.current?.destroy();

    if (v.canPlayType("application/vnd.apple.mpegurl")) {
      v.src = proxyUrl;
      v.play().catch(() => {});
      v.onerror = () => setError("Stream is offline or unreachable.");
    } else if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true });
      hlsRef.current = hls;
      hls.loadSource(proxyUrl);
      hls.attachMedia(v);
      hls.on(Hls.Events.MANIFEST_PARSED, () => v.play().catch(() => {}));
      hls.on(Hls.Events.ERROR, (_e, data) => {
        if (data.fatal) setError("This channel is offline right now. Try another one.");
      });
    } else {
      setError("HLS not supported in this browser.");
    }
    return () => {
      hlsRef.current?.destroy();
      hlsRef.current = null;
    };
  }, [proxyUrl, isYouTube]);

  const enterFullscreen = async () => {
    const v = videoRef.current as any;
    if (!v) return;
    try {
      const req = v.requestFullscreen || v.webkitEnterFullscreen || v.webkitRequestFullscreen;
      await req?.call(v);
      try {
        await (screen as any).orientation?.lock?.("landscape");
      } catch {
        /* ignore */
      }
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden">
      {/* Channel logo overlay */}
      {channel.logo && (
        <div className="absolute top-2 left-2 z-10 bg-black/60 backdrop-blur rounded-md p-1.5 border border-white/10">
          <img src={channel.logo} alt="" className="h-6 max-w-[80px] object-contain" />
        </div>
      )}
      {isYouTube ? (
        <iframe
          key={channel.url}
          src={channel.embedUrl || channel.url}
          className="absolute inset-0 w-full h-full border-0"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          title={channel.name}
        />
      ) : (
        <video
          ref={videoRef}
          controls
          playsInline
          onDoubleClick={enterFullscreen}
          className="w-full h-full"
        />
      )}
      {error && !isYouTube && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 text-white text-sm px-4 text-center">
          {error}
        </div>
      )}
    </div>
  );
};



import { loadChannels, saveChannels, subscribeChannels, type CustomChannel } from "@/lib/customLiveChannels";
import { useSearchParams } from "react-router-dom";


type LiveTVChannel = IptvChannel & { id: string; source: "playlist" | "custom" };

const toPlayable = (c: CustomChannel): LiveTVChannel => {
  const isHls = /\.m3u8(\?|$)/i.test(c.url);
  let embed = c.url;
  const yt = c.url.match(/(?:youtube\.com\/(?:watch\?v=|live\/|embed\/)|youtu\.be\/)([\w-]{6,})/i);
  if (yt) embed = `https://www.youtube.com/embed/${yt[1]}?autoplay=1`;
  return {
    id: c.id,
    source: "custom",
    name: c.name,
    url: isHls ? c.url : embed,
    logo: c.logo,
    group: "Custom",
    kind: isHls ? "hls" : "youtube",
    embedUrl: isHls ? undefined : embed,
  };
};

const readFile = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(file);
  });

const AddChannelDialog = ({ onClose, onSave }: { onClose: () => void; onSave: (c: CustomChannel) => void }) => {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [logo, setLogo] = useState("");
  const [err, setErr] = useState("");

  const save = () => {
    if (!name.trim()) return setErr("Add a channel name.");
    if (!/^https?:\/\//i.test(url.trim())) return setErr("Add a valid link starting with http.");
    onSave({ id: String(Date.now()), name: name.trim().slice(0, 60), url: url.trim(), logo });
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-background/80 backdrop-blur p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-5 space-y-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">Add channel</h2>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-muted text-muted-foreground"><X className="w-4 h-4" /></button>
        </div>
        <label className="block">
          <span className="text-xs font-semibold text-muted-foreground">Logo</span>
          <div className="mt-1 flex items-center gap-3">
            <div className="w-20 h-14 rounded-lg bg-muted grid place-items-center overflow-hidden">
              {logo ? <img src={logo} alt="" className="w-full h-full object-contain" /> : <Tv className="w-5 h-5 text-muted-foreground" />}
            </div>
            <input
              type="file"
              accept="image/*"
              className="text-xs text-muted-foreground"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) setLogo(await readFile(f));
              }}
            />
          </div>
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-muted-foreground">Channel name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" placeholder="e.g. Citizen TV" />
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-muted-foreground">Stream / TV link</span>
          <input value={url} onChange={(e) => setUrl(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" placeholder="https://…/playlist.m3u8 or YouTube link" />
        </label>
        {err && <p className="text-xs text-destructive">{err}</p>}
        <button onClick={save} className="w-full rounded-lg bg-primary py-2.5 text-sm font-bold text-primary-foreground">Save channel</button>
      </div>
    </div>
  );
};

const LiveTVPage = () => {
  const [channels, setChannelsState] = useState<CustomChannel[]>(loadChannels);
  const [playlistChannels, setPlaylistChannels] = useState<IptvChannel[]>([]);
  const [playlistLoading, setPlaylistLoading] = useState(true);
  const [playlistError, setPlaylistError] = useState("");
  const [playlistReload, setPlaylistReload] = useState(0);
  const [active, setActive] = useState<LiveTVChannel | null>(null);
  const [adding, setAdding] = useState(false);
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("All");
  const [params] = useSearchParams();

  const setChannels = (fn: (p: CustomChannel[]) => CustomChannel[]) => {
    const next = fn(loadChannels());
    setChannelsState(next);
    saveChannels(next);
  };

  useEffect(() => subscribeChannels(() => setChannelsState(loadChannels())), []);

  useEffect(() => {
    const controller = new AbortController();
    setPlaylistLoading(true);
    setPlaylistError("");
    fetchIptvChannels(controller.signal)
      .then((loaded) => setPlaylistChannels(loaded))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setPlaylistError(error instanceof Error ? error.message : "Unable to load the iptv-org playlist.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setPlaylistLoading(false);
      });
    return () => controller.abort();
  }, [playlistReload]);

  useEffect(() => {
    const id = params.get("ch");
    if (id) {
      const c = loadChannels().find((x) => x.id === id);
      if (c) setActive(toPlayable(c));
    }
  }, [params]);

  const playlistItems = useMemo(
    () => playlistChannels.map((channel) => ({
      ...channel,
      id: `iptv:${channel.url}`,
      source: "playlist" as const,
      kind: "hls" as const,
    })),
    [playlistChannels],
  );
  const customItems = useMemo(() => channels.map(toPlayable), [channels]);
  const allChannels = useMemo(() => [...playlistItems, ...customItems], [playlistItems, customItems]);
  const groups = useMemo(
    () => [...new Set(allChannels.map((channel) => channel.group || "Other"))].sort((a, b) => a.localeCompare(b)),
    [allChannels],
  );
  const filteredChannels = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return allChannels.filter((channel) => {
      const matchesGroup = group === "All" || (channel.group || "Other") === group;
      const matchesSearch = !term || `${channel.name} ${channel.group || ""} ${channel.country || ""}`.toLocaleLowerCase().includes(term);
      return matchesGroup && matchesSearch;
    });
  }, [allChannels, group, search]);

  return (
    <AppLayout>
      <SEO title="Live TV – Cinider" description="Watch your own live TV channels on Cinider." canonicalPath="/live-tv" />
      <div className="mx-auto max-w-7xl space-y-4 px-4 py-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-foreground">Live TV</h1>
            <p className="text-xs text-muted-foreground">Channels from the iptv-org public playlist and your saved channels.</p>
          </div>
          <span className="text-xs text-muted-foreground" aria-live="polite">
            {playlistLoading ? "Loading playlist…" : `${playlistChannels.length} playlist channels`}
          </span>
        </header>
        <div className="grid items-start gap-4 lg:grid-cols-[310px_minmax(0,1fr)]">
          <aside aria-label="Live TV channels" className="overflow-hidden rounded-xl border border-border bg-card/70">
            <div className="space-y-3 border-b border-border p-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-foreground">Channels</h2>
                <span className="text-xs text-muted-foreground">{filteredChannels.length}</span>
              </div>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search channels"
                aria-label="Search live TV channels"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              />
              <select
                value={group}
                onChange={(event) => setGroup(event.target.value)}
                aria-label="Filter channels by category"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              >
                <option value="All">All categories</option>
                {groups.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
            {playlistLoading && <p className="p-3 text-sm text-muted-foreground" role="status">Loading playlist…</p>}
            {playlistError && (
              <div className="space-y-2 p-3 text-sm text-foreground" role="alert">
                <p>Could not load the iptv-org playlist: {playlistError}</p>
                <button onClick={() => setPlaylistReload((value) => value + 1)} className="rounded-md border border-border px-3 py-1.5 font-semibold hover:bg-muted">
                  Retry
                </button>
              </div>
            )}
            <div className="max-h-[48vh] overflow-y-auto overscroll-contain lg:max-h-[calc(100vh-17rem)]">
              {filteredChannels.map((channel) => (
                <div key={channel.id} className="flex items-center gap-1 border-b border-border/60 px-2 py-1 last:border-b-0">
                  <button
                    onClick={() => setActive(channel)}
                    aria-pressed={active?.id === channel.id}
                    className={`flex min-w-0 flex-1 items-center gap-3 rounded-lg px-2 py-2 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary ${
                      active?.id === channel.id ? "bg-primary/15 text-foreground" : "text-foreground hover:bg-muted/70"
                    }`}
                  >
                    <span className="grid h-9 w-12 shrink-0 place-items-center overflow-hidden rounded-md bg-background p-1">
                      {channel.logo ? <img src={channel.logo} alt="" className="max-h-full max-w-full object-contain" /> : <Tv className="h-5 w-5 text-muted-foreground" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{channel.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{channel.group || "Other"}</span>
                    </span>
                  </button>
                  {channel.source === "custom" && (
                    <button
                      onClick={() => {
                        setChannels((current) => current.filter((saved) => saved.id !== channel.id));
                        if (active?.id === channel.id) setActive(null);
                      }}
                      className="rounded-md p-2 text-muted-foreground outline-none hover:text-destructive focus-visible:ring-2 focus-visible:ring-primary"
                      aria-label={`Remove ${channel.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              {!playlistLoading && !playlistError && filteredChannels.length === 0 && (
                <p className="p-3 text-sm text-muted-foreground">No channels match this search or category.</p>
              )}
            </div>
            <button
              onClick={() => setAdding(true)}
              className="flex w-full items-center justify-center gap-2 border-t border-border px-3 py-3 text-sm font-semibold text-primary outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
            >
              <Plus className="h-4 w-4" /> Add channel
            </button>
          </aside>

          <section className="min-w-0 space-y-3">
            {active ? (
              <>
                <button onClick={() => setActive(null)} className="inline-flex items-center gap-1 rounded-md text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary">
                  <ChevronLeft className="h-4 w-4" /> Back to channel list
                </button>
                <LiveChannelPlayer key={active.id} channel={active} />
                <div>
                  <h2 className="text-lg font-bold text-foreground">{active.name}</h2>
                  <p className="text-sm text-muted-foreground">{active.group || "Other"}{active.country ? ` · ${active.country}` : ""}</p>
                </div>
              </>
            ) : (
              <div className="grid aspect-video place-items-center rounded-xl border border-border bg-card/60 p-6 text-center">
                <div className="space-y-3">
                  <Tv className="mx-auto h-10 w-10 text-primary" />
                  <h2 className="text-lg font-bold text-foreground">Choose a channel</h2>
                  <p className="text-sm text-muted-foreground">Select one from the channel list to start watching.</p>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
      {adding && (
        <AddChannelDialog
          onClose={() => setAdding(false)}
          onSave={(c) => { setChannels((p) => [...p, c]); setAdding(false); }}
        />
      )}
    </AppLayout>
  );
};

export default LiveTVPage;
