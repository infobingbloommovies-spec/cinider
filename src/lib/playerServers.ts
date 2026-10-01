export type PlayerSource = "cinesrc" | "vidcore" | "vidnest" | "vidlink" | "vidsrc" | "vidgod" | "filmu" | "vidbolt";

export const PLAYER_SERVER_EVENT = "cinider:player-servers:changed";
const STORAGE_KEY = "cinider:player-servers";

type MediaType = "movie" | "tv";
type UrlBuilder = (type: MediaType, id: string, season: number, episode: number) => string;

export const PLAYER_SERVERS: Record<PlayerSource, { name: string; url: UrlBuilder }> = {
  cinesrc: { name: "Nova", url: (type, id, season, episode) => type === "movie" ? `https://cinesrc.st/embed/movie/${id}` : `https://cinesrc.st/embed/tv/${id}/${season}/${episode}` },
  vidcore: { name: "Crimson", url: (type, id, season, episode) => type === "movie" ? `https://vidcore.io/embed/movie/${id}` : `https://vidcore.io/embed/tv/${id}/${season}/${episode}` },
  vidnest: { name: "Helix", url: (type, id, season, episode) => type === "movie" ? `https://vidnest.fun/movie/${id}` : `https://vidnest.fun/tv/${id}/${season}/${episode}` },
  vidlink: { name: "Astra", url: (type, id, season, episode) => type === "movie" ? `https://vidlink.pro/movie/${id}` : `https://vidlink.pro/tv/${id}/${season}/${episode}` },
  vidsrc: { name: "Ironclad", url: (type, id, season, episode) => type === "movie" ? `https://vidsrcme.ru/embed/movie?tmdb=${id}` : `https://vidsrcme.ru/embed/tv?tmdb=${id}&season=${season}&episode=${episode}` },
  vidgod: { name: "Vale", url: (type, id, season, episode) => type === "movie" ? `https://vidgod.site/movie/${id}` : `https://vidgod.site/tv/${id}/${season}/${episode}` },
  filmu: { name: "Lumen", url: (type, id, season, episode) => type === "movie" ? `https://embed.filmu.in/movie/${id}` : `https://embed.filmu.in/tv/${id}/${season}/${episode}` },
  vidbolt: { name: "Cipher", url: (type, id, season, episode) => type === "movie" ? `https://vidbolt.xyz/movie/${id}?theme=9b5cff` : `https://vidbolt.xyz/tv/${id}/${season}/${episode}?theme=9b5cff` },
};

export const PLAYER_SOURCE_OPTIONS = (Object.keys(PLAYER_SERVERS) as PlayerSource[]).map((id) => ({
  id,
  label: PLAYER_SERVERS[id].name,
}));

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

  const hasIdToken = custom.includes("{id}");
  const resolved = custom
    .replaceAll("{type}", type)
    .replaceAll("{id}", encodeURIComponent(id))
    .replaceAll("{season}", String(season))
    .replaceAll("{episode}", String(episode));
  if (hasIdToken) return resolved;
  return `${resolved.replace(/\/$/, "")}/${encodeURIComponent(id)}`;
}