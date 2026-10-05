export type PlayerSource = "dulo" | "cinesrc" | "vidcore" | "vidnest" | "vidlink" | "vidsrc" | "vidgod" | "filmu" | "vidbolt";

export const PLAYER_SERVER_EVENT = "cinider:player-servers:changed";
const STORAGE_KEY = "cinider:player-servers";

type MediaType = "movie" | "tv";
type UrlBuilder = (type: MediaType, id: string, season: number, episode: number) => string;

export const PLAYER_SERVERS: Record<PlayerSource, { name: string; url: UrlBuilder }> = {
  dulo: { name: "Dulo", url: (type, id, season, episode) => type === "movie" ? `https://dulo.mov/watch/movie/${id}` : `https://dulo.mov/watch/tv/${id}/${season}/${episode}` },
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