export type PlayerSource = "cinesrc" | "moviesapi" | "vidzen" | "vidbolt" | "vidcore" | "vidnest" | "vidlink" | "vidsrc" | "filmu" | "dulo";

export const PLAYER_SERVER_EVENT = "cinider:player-servers:changed";
const STORAGE_KEY = "cinider:player-servers";

type MediaType = "movie" | "tv";
type UrlBuilder = (type: MediaType, id: string, season: number, episode: number) => string;

const path = (base: string, suffix = ""): UrlBuilder => (type, id, season, episode) =>
  type === "movie" ? `${base}/movie/${id}${suffix}` : `${base}/tv/${id}/${season}/${episode}${suffix}`;

// Order here is the order shown in the player. First entry is the default.
export const PLAYER_SERVERS: Record<PlayerSource, { name: string; url: UrlBuilder; protected?: boolean }> = {
  cinesrc: { name: "Default", url: path("https://cinesrc.st/embed") , protected: true },
  moviesapi: { name: "Nova", url: path("https://moviesapi.to") , protected: true },
  vidzen: { name: "Vale", url: path("https://vidzen.fun") , protected: true },
  vidbolt: { name: "VidBolt", url: path("https://vidbolt.xyz", "?theme=9b5cff") },
  vidcore: { name: "Crimson", url: path("https://vidcore.io/embed") },
  vidnest: { name: "Helix", url: path("https://vidnest.fun") },
  vidlink: { name: "Astra", url: path("https://vidlink.pro") },
  vidsrc: { name: "Ironclad", url: path("https://vidsrcme.ru/embed") },
  filmu: { name: "Lumen", url: path("https://embed.filmu.in") },
  dulo: { name: "Happer", url: (type, id, season, episode) => type === "movie" ? `https://dulo.mov/watch/movie/${id}` : `https://dulo.mov/watch/tv/${id}/${season}/${episode}` },
};

export const DEFAULT_PLAYER_SOURCE: PlayerSource = "cinesrc";

export const PLAYER_SOURCE_OPTIONS = (Object.keys(PLAYER_SERVERS) as PlayerSource[]).map((id) => ({
  id,
  label: PLAYER_SERVERS[id].protected ? `${PLAYER_SERVERS[id].name} (Protected)` : PLAYER_SERVERS[id].name,
  protected: !!PLAYER_SERVERS[id].protected,
}));

/** "Turn off ads & redirects" — when on, protected servers play inside a sandbox that blocks pop-ups and redirects. */
export function isRedirectBlockOn(): boolean {
  try { const v = localStorage.getItem("cinider:tv:blockRedirects"); return v ? JSON.parse(v) === true : true; } catch { return true; }
}

export type ServerOverrides = Partial<Record<PlayerSource, string>>;

export function loadServerOverrides(): ServerOverrides {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value ? JSON.parse(value) as ServerOverrides : {};
  } catch {
    return {};
  }
}

export function saveServerOverride(source: PlayerSource, template: string) {
  const overrides = loadServerOverrides();
  const cleaned = template.trim();
  if (cleaned) overrides[source] = cleaned;
  else delete overrides[source];
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
  window.dispatchEvent(new CustomEvent(PLAYER_SERVER_EVENT));
}

export function getEmbedUrl(source: PlayerSource, type: MediaType, id: string, season: number, episode: number) {
  const custom = loadServerOverrides()[source]?.trim();
  if (!custom) return PLAYER_SERVERS[source].url(type, id, season, episode);

  // Keep older saved templates working, while new settings only require a
  // plain server link. This also lets existing users migrate without resets.
  const hasIdToken = custom.includes("{id}");
  if (hasIdToken) {
    return custom
      .split("{type}").join(type)
      .split("{id}").join(encodeURIComponent(id))
      .split("{season}").join(String(season))
      .split("{episode}").join(String(episode));
  }

  const encodedId = encodeURIComponent(id);
  const clean = custom.replace(/\/$/, "");

  // Query-style players commonly use links such as `...?tmdb=`. Add the
  // title ID and TV episode details without making users write templates.
  if (/[?&](tmdb|id)=$/i.test(clean) || clean.endsWith("=")) {
    const withId = `${clean}${encodedId}`;
    return type === "tv" ? `${withId}&season=${season}&episode=${episode}` : withId;
  }

  // If the pasted address already ends in movie/tv, keep that server's path
  // shape and switch the media segment when necessary.
  if (/\/(movie|tv)$/i.test(clean)) {
    const mediaBase = clean.replace(/\/(movie|tv)$/i, `/${type}`);
    return type === "tv"
      ? `${mediaBase}/${encodedId}/${season}/${episode}`
      : `${mediaBase}/${encodedId}`;
  }

  return type === "tv"
    ? `${clean}/tv/${encodedId}/${season}/${episode}`
    : `${clean}/movie/${encodedId}`;
}