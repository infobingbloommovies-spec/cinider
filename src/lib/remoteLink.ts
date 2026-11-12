// Phone ↔ TV link over a public relay (ntfy.sh). The TV shows a QR with a short code;
// the phone page publishes commands to that code's topic and the TV listens.
export type RemoteCmd =
  | { t: "key"; key: "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight" | "Enter" | "Back" | "Home" }
  | { t: "search"; q: string }
  | { t: "open"; kind: "movie" | "tv"; id: number }
  | { t: "watchlist"; kind: "movie" | "tv"; id: number; title: string; poster?: string | null };

const CODE_KEY = "cinider:remote:code";
const topic = (code: string) => `cinider-remote-${code.toLowerCase()}`;

export function getTvCode(): string {
  let c = localStorage.getItem(CODE_KEY);
  if (!c) {
    const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    c = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => abc[b % abc.length]).join("");
    localStorage.setItem(CODE_KEY, c);
  }
  return c;
}

export async function sendRemote(code: string, cmd: RemoteCmd) {
  await fetch(`https://ntfy.sh/${topic(code)}`, { method: "POST", body: JSON.stringify(cmd) });
}

export function listenRemote(code: string, onCmd: (c: RemoteCmd) => void): () => void {
  const es = new EventSource(`https://ntfy.sh/${topic(code)}/sse`);
  es.onmessage = (e) => {
    try { const m = JSON.parse(e.data); if (m.event === "message" && m.message) onCmd(JSON.parse(m.message)); } catch { /* ignore */ }
  };
  return () => es.close();
}

const WL_KEY = "cinider:watchlist:tmdb";
export interface TmdbWatchItem { kind: "movie" | "tv"; id: number; title: string; poster?: string | null }
export const loadTmdbWatchlist = (): TmdbWatchItem[] => { try { return JSON.parse(localStorage.getItem(WL_KEY) || "[]"); } catch { return []; } };
export function addTmdbWatchlist(item: TmdbWatchItem) {
  const list = loadTmdbWatchlist().filter((x) => !(x.id === item.id && x.kind === item.kind));
  localStorage.setItem(WL_KEY, JSON.stringify([item, ...list]));
  window.dispatchEvent(new Event("mylist-updated"));
}
export function removeTmdbWatchlist(kind: string, id: number) {
  localStorage.setItem(WL_KEY, JSON.stringify(loadTmdbWatchlist().filter((x) => !(x.id === id && x.kind === kind))));
  window.dispatchEvent(new Event("mylist-updated"));
}
