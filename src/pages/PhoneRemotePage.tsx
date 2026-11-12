import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Home, Undo2, Play, Plus, Search, Check } from "lucide-react";
import { searchMulti, img } from "@/lib/tmdb";
import { sendRemote, type RemoteCmd } from "@/lib/remoteLink";

const PhoneRemotePage = () => {
  const [params, setParams] = useSearchParams();
  const code = (params.get("code") || "").toUpperCase();
  const [entry, setEntry] = useState("");
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<"remote" | "search">("remote");
  const [added, setAdded] = useState<string[]>([]);
  const send = (c: RemoteCmd) => { navigator.vibrate?.(15); sendRemote(code, c).catch(() => {}); };
  const { data: results = [], isFetching } = useQuery({
    queryKey: ["remote-search", q], enabled: q.length > 1,
    queryFn: async () => ((await searchMulti(q)) as any[]).filter((r) => r.media_type === "movie" || r.media_type === "tv").slice(0, 20),
  });

  if (!code) return (
    <div className="grid min-h-screen place-items-center bg-background p-6">
      <form className="w-full max-w-sm space-y-4" onSubmit={(e) => { e.preventDefault(); if (entry.trim()) setParams({ code: entry.trim().toUpperCase() }); }}>
        <h1 className="text-2xl font-extrabold text-foreground">Connect to your TV</h1>
        <p className="text-sm text-muted-foreground">Enter the code shown on the TV under “Connect phone”.</p>
        <input value={entry} onChange={(e) => setEntry(e.target.value)} maxLength={6} placeholder="ABC123"
          className="h-14 w-full rounded-xl border border-border bg-card text-center text-2xl font-bold uppercase tracking-[0.3em] text-foreground" />
        <button className="h-12 w-full rounded-xl bg-primary font-bold text-primary-foreground">Connect</button>
      </form>
    </div>
  );

  const pad = "grid h-16 w-16 place-items-center rounded-2xl bg-card text-foreground ring-1 ring-border active:scale-95 active:bg-primary active:text-primary-foreground";
  return (
    <div className="min-h-screen bg-background pb-8 text-foreground">
      <header className="flex items-center justify-between p-4">
        <p className="text-lg font-extrabold">Cinider Remote</p>
        <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-bold text-primary">TV {code}</span>
      </header>
      <div className="mx-4 mb-5 grid grid-cols-2 rounded-xl bg-card p-1">
        {(["remote", "search"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`h-10 rounded-lg text-sm font-bold capitalize ${tab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>{t === "remote" ? "Remote" : "Search & play"}</button>
        ))}
      </div>
      {tab === "remote" ? (
        <div className="flex flex-col items-center gap-8">
          <div className="grid grid-cols-3 gap-3">
            <span /><button className={pad} onClick={() => send({ t: "key", key: "ArrowUp" })} aria-label="Up"><ChevronUp /></button><span />
            <button className={pad} onClick={() => send({ t: "key", key: "ArrowLeft" })} aria-label="Left"><ChevronLeft /></button>
            <button className={`${pad} bg-primary text-primary-foreground font-black`} onClick={() => send({ t: "key", key: "Enter" })}>OK</button>
            <button className={pad} onClick={() => send({ t: "key", key: "ArrowRight" })} aria-label="Right"><ChevronRight /></button>
            <span /><button className={pad} onClick={() => send({ t: "key", key: "ArrowDown" })} aria-label="Down"><ChevronDown /></button><span />
          </div>
          <div className="flex gap-4">
            <button className="flex h-12 items-center gap-2 rounded-full bg-card px-6 font-bold ring-1 ring-border" onClick={() => send({ t: "key", key: "Back" })}><Undo2 className="h-4 w-4" /> Back</button>
            <button className="flex h-12 items-center gap-2 rounded-full bg-card px-6 font-bold ring-1 ring-border" onClick={() => send({ t: "key", key: "Home" })}><Home className="h-4 w-4" /> Home</button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 px-4">
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (q.trim()) send({ t: "search", q: q.trim() }); }}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search movies & shows"
              className="h-12 flex-1 rounded-xl border border-border bg-card px-4 text-foreground" />
            <button className="grid h-12 w-12 place-items-center rounded-xl bg-primary text-primary-foreground" aria-label="Search on TV"><Search className="h-5 w-5" /></button>
          </form>
          {isFetching && <p className="text-sm text-muted-foreground">Searching…</p>}
          {results.map((r: any) => {
            const kind = r.media_type as "movie" | "tv"; const title = r.title || r.name; const key = `${kind}-${r.id}`;
            return (
              <div key={key} className="flex items-center gap-3 rounded-xl bg-card p-2 ring-1 ring-border">
                <img src={img(r.poster_path, "w200")} alt="" className="h-20 w-14 rounded-lg bg-muted object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{title}</p>
                  <p className="text-xs text-muted-foreground">{kind === "tv" ? "Series" : "Movie"} {(r.release_date || r.first_air_date || "").slice(0, 4)}</p>
                </div>
                <button onClick={() => { send({ t: "watchlist", kind, id: r.id, title, poster: r.poster_path }); setAdded((a) => [...a, key]); }}
                  className="grid h-11 w-11 place-items-center rounded-full bg-muted" aria-label="Add to Watchlist">{added.includes(key) ? <Check className="h-4 w-4 text-primary" /> : <Plus className="h-4 w-4" />}</button>
                <button onClick={() => send({ t: "open", kind, id: r.id })} className="grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground" aria-label="Play on TV"><Play className="h-4 w-4 fill-current" /></button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default PhoneRemotePage;
