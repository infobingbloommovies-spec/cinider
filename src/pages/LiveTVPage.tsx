import { useEffect, useMemo, useRef, useState } from "react";
import Hls from "hls.js";
import { Plus, Trash2, ChevronLeft, Tv, X } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";
import type { IptvChannel } from "@/lib/iptv";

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


const toPlayable = (c: CustomChannel): IptvChannel => {
  const isHls = /\.m3u8(\?|$)/i.test(c.url);
  let embed = c.url;
  const yt = c.url.match(/(?:youtube\.com\/(?:watch\?v=|live\/|embed\/)|youtu\.be\/)([\w-]{6,})/i);
  if (yt) embed = `https://www.youtube.com/embed/${yt[1]}?autoplay=1`;
  return {
    name: c.name,
    url: isHls ? c.url : embed,
    logo: c.logo,
    group: "Custom",
    kind: isHls ? "hls" : "youtube",
    embedUrl: isHls ? undefined : embed,
  } as IptvChannel;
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
  const [active, setActive] = useState<CustomChannel | null>(null);
  const [adding, setAdding] = useState(false);
  const [params] = useSearchParams();

  const setChannels = (fn: (p: CustomChannel[]) => CustomChannel[]) => {
    const next = fn(loadChannels());
    setChannelsState(next);
    saveChannels(next);
  };

  useEffect(() => subscribeChannels(() => setChannelsState(loadChannels())), []);

  useEffect(() => {
    const id = params.get("ch");
    if (id) {
      const c = loadChannels().find((x) => x.id === id);
      if (c) setActive(c);
    }
  }, [params]);

  const playable = useMemo(() => (active ? toPlayable(active) : null), [active]);

  return (
    <AppLayout>
      <SEO title="Live TV – Cinider" description="Watch your own live TV channels on Cinider." canonicalPath="/live-tv" />
      <div className="px-4 py-4 max-w-6xl mx-auto space-y-5">
        {playable && (
          <div className="space-y-2">
            <button onClick={() => setActive(null)} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
              <ChevronLeft className="w-4 h-4" /> Back to channels
            </button>
            <LiveChannelPlayer key={active!.id} channel={playable} />
            <p className="text-base font-bold text-foreground">{active!.name}</p>
          </div>
        )}

        <h1 className="text-xl font-extrabold text-foreground">Live TV</h1>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {channels.map((c) => (
            <div key={c.id} className="group relative rounded-xl border border-border bg-card overflow-hidden">
              <button onClick={() => setActive(c)} className="block w-full text-left">
                <div className="aspect-[4/3] bg-muted grid place-items-center p-4">
                  {c.logo ? <img src={c.logo} alt={c.name} className="max-h-full max-w-full object-contain" /> : <Tv className="w-8 h-8 text-muted-foreground" />}
                </div>
                <p className="px-3 py-2 text-sm font-semibold text-foreground truncate">{c.name}</p>
              </button>
              <button
                onClick={() => { setChannels((p) => p.filter((x) => x.id !== c.id)); if (active?.id === c.id) setActive(null); }}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-background/80 text-muted-foreground hover:text-destructive"
                aria-label={`Remove ${c.name}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          <button
            onClick={() => setAdding(true)}
            className="aspect-[4/3] rounded-xl border-2 border-dashed border-border hover:border-primary text-muted-foreground hover:text-primary grid place-items-center transition-colors"
          >
            <span className="flex flex-col items-center gap-2 text-sm font-semibold"><Plus className="w-8 h-8" /> Add channel</span>
          </button>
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
