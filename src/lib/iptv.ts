// IPTV-org M3U parser + curated official-logo overrides.
// Source: https://iptv-org.github.io/iptv/index.m3u (CORS-enabled)

import cnnLogo from "@/assets/livetv/cnn.png.asset.json";
import bbcLogo from "@/assets/livetv/bbc.png.asset.json";
import foxLogo from "@/assets/livetv/foxnews.png.asset.json";
import msnbcLogo from "@/assets/livetv/msnbc.png.asset.json";
import cnbcLogo from "@/assets/livetv/cnbc.png.asset.json";
import bloombergLogo from "@/assets/livetv/bloomberg.png.asset.json";
import bbcNewsLogo from "@/assets/livetv/bbcnews.png.asset.json";
import bloomberg2Logo from "@/assets/livetv/bloomberg2.png.asset.json";
import cnn2Logo from "@/assets/livetv/cnn2.png.asset.json";
import foxnews2Logo from "@/assets/livetv/foxnews2.png.asset.json";

export interface IptvChannel {
  name: string;
  url: string;
  logo?: string;
  group?: string;
  country?: string;
  kind?: "hls" | "youtube";
  handle?: string;
  embedUrl?: string;
}


// Official-logo overrides keyed by lowercased channel-name substring match.
export const OFFICIAL_LOGOS: Array<{ match: RegExp; url: string }> = [
  { match: /cnn\s*(int|international|world)/i, url: cnn2Logo.url },
  { match: /\bcnn\b/i, url: cnnLogo.url },
  { match: /bbc\s*news/i, url: bbcNewsLogo.url },
  { match: /\bbbc\b/i, url: bbcLogo.url },
  { match: /fox\s*news\s*(2|hd)/i, url: foxnews2Logo.url },
  { match: /fox\s*news/i, url: foxLogo.url },
  { match: /\bmsnbc\b/i, url: msnbcLogo.url },
  { match: /\bcnbc\b/i, url: cnbcLogo.url },
  { match: /bloomberg\s*(originals|tv\s*\+)/i, url: bloomberg2Logo.url },
  { match: /bloomberg/i, url: bloombergLogo.url },
];

export const applyOfficialLogo = (channel: IptvChannel): IptvChannel => {
  const hit = OFFICIAL_LOGOS.find((o) => o.match.test(channel.name));
  return hit ? { ...channel, logo: hit.url } : channel;
};

// The playlist is fetched directly from iptv-org; only HTTPS HLS links are playable here.
const M3U_URL = "https://iptv-org.github.io/iptv/index.m3u";

const attr = (line: string, key: string) => {
  const m = new RegExp(`${key}="([^"]*)"`).exec(line);
  return m ? m[1] : undefined;
};

async function fetchM3U(url: string, signal?: AbortSignal): Promise<string> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`M3U ${res.status}`);
  return res.text();
}

export function parseIptvPlaylist(text: string): IptvChannel[] {
  const lines = text.split(/\r?\n/);
  const out: IptvChannel[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line.startsWith("#EXTINF")) continue;
    let url = "";
    for (let j = i + 1; j < lines.length; j++) {
      const candidate = lines[j].trim();
      if (!candidate) continue;
      if (candidate.startsWith("#EXTINF")) break;
      if (candidate.startsWith("#")) continue;
      url = candidate;
      break;
    }
    if (!/^https:\/\//i.test(url) || !/\.m3u8(?:[?#]|$)/i.test(url) || seen.has(url)) continue;
    seen.add(url);
    const namePart = line.split(",").slice(1).join(",").trim();
    out.push({
      name: (namePart || "Unknown").replace(/\s*[ⓈⒼ]$/u, ""),
      url,
      logo: attr(line, "tvg-logo"),
      group: attr(line, "group-title") || "Other",
      country: attr(line, "tvg-country"),
    });
  }
  return out.map(applyOfficialLogo);
}

export async function fetchIptvChannels(signal?: AbortSignal): Promise<IptvChannel[]> {
  const text = await fetchM3U(M3U_URL, signal);
  const channels = parseIptvPlaylist(text);
  if (channels.length === 0) {
    throw new Error("The iptv-org playlist did not contain any HTTPS HLS channels.");
  }
  return channels;
}


// thetvapp.to passive embed channel directory
export interface TvAppChannel {
  name: string;
  slug: string;
  category: string;
}

export const TVAPP_CHANNELS: TvAppChannel[] = [
  // News
  { name: "BBC News", slug: "bbc-news", category: "News" },
  { name: "CNN", slug: "cnn", category: "News" },
  { name: "Fox News", slug: "fox-news", category: "News" },
  { name: "MSNBC", slug: "msnbc", category: "News" },
  { name: "CNBC", slug: "cnbc", category: "News" },
  { name: "Bloomberg", slug: "bloomberg", category: "News" },
  { name: "Sky News", slug: "sky-news", category: "News" },
  { name: "Al Jazeera", slug: "al-jazeera-english", category: "News" },
  // Sports
  { name: "ESPN", slug: "espn", category: "Sports" },
  { name: "ESPN 2", slug: "espn2", category: "Sports" },
  { name: "Fox Sports 1", slug: "fox-sports-1", category: "Sports" },
  { name: "NFL Network", slug: "nfl-network", category: "Sports" },
  { name: "NBA TV", slug: "nba-tv", category: "Sports" },
  { name: "MLB Network", slug: "mlb-network", category: "Sports" },
  { name: "Tennis Channel", slug: "tennis-channel", category: "Sports" },
  // Entertainment
  { name: "MTV", slug: "mtv", category: "Entertainment" },
  { name: "VH1", slug: "vh1", category: "Entertainment" },
  { name: "Comedy Central", slug: "comedy-central", category: "Entertainment" },
  { name: "TNT", slug: "tnt", category: "Entertainment" },
  { name: "TBS", slug: "tbs", category: "Entertainment" },
  { name: "USA Network", slug: "usa-network", category: "Entertainment" },
  { name: "FX", slug: "fx", category: "Entertainment" },
  { name: "AMC", slug: "amc", category: "Entertainment" },
  { name: "Bravo", slug: "bravo", category: "Entertainment" },
  // Discovery / Docs
  { name: "Discovery", slug: "discovery", category: "Documentary" },
  { name: "Animal Planet", slug: "animal-planet", category: "Documentary" },
  { name: "History", slug: "history", category: "Documentary" },
  { name: "National Geographic", slug: "national-geographic", category: "Documentary" },
  { name: "Science", slug: "science", category: "Documentary" },
  { name: "Travel Channel", slug: "travel-channel", category: "Documentary" },
  // Kids
  { name: "Cartoon Network", slug: "cartoon-network", category: "Kids" },
  { name: "Nickelodeon", slug: "nickelodeon", category: "Kids" },
  { name: "Disney Channel", slug: "disney-channel", category: "Kids" },
  { name: "Disney Junior", slug: "disney-junior", category: "Kids" },
  // Lifestyle
  { name: "Food Network", slug: "food-network", category: "Lifestyle" },
  { name: "HGTV", slug: "hgtv", category: "Lifestyle" },
  { name: "TLC", slug: "tlc", category: "Lifestyle" },
  { name: "Lifetime", slug: "lifetime", category: "Lifestyle" },
  { name: "E!", slug: "e", category: "Lifestyle" },
];

export const tvappEmbedUrl = (slug: string) => `https://thetvapp.to/embed/${slug}/`;
