import { Link } from "react-router-dom";
const STREAMING_UNIVERSE = [
  { name: "Netflix", category: "Subscription", url: "https://netflix.com", region: "Global", bg: "#0b0b0b", fg: "#E50914" },
  { name: "Disney+", category: "Subscription", url: "https://disneyplus.com", region: "Global", bg: "#02264a", fg: "#ffffff" },
  { name: "Prime Video", category: "Subscription", url: "https://primevideo.com", region: "Global", bg: "#000814", fg: "#00A8E1" },
  { name: "Hulu", category: "Subscription", url: "https://hulu.com", region: "US", bg: "#0b0c0f", fg: "#1CE783" },
  { name: "Apple TV+", category: "Subscription", url: "https://apple.com/tv", region: "Global", bg: "#000000", fg: "#ffffff" },
  { name: "Tubi", category: "Free", url: "https://tubitv.com", region: "US, UK, CA, AU", bg: "#5b21b6", fg: "#FCE305" },
  { name: "Pluto TV", category: "Free", url: "https://pluto.tv", region: "Global", bg: "#101010", fg: "#FFF200" },
  { name: "Plex", category: "Free", url: "https://watch.plex.tv", region: "Global", bg: "#1f1f1f", fg: "#E5A00D" },
  { name: "Roku Channel", category: "Free", url: "https://therokuchannel.roku.com", region: "US, UK, CA", bg: "#2d1245", fg: "#ffffff" },
  { name: "YouTube TV", category: "Live", url: "https://tv.youtube.com", region: "US", bg: "#ffffff", fg: "#FF0000" },
  { name: "FuboTV", category: "Live", url: "https://fubo.tv", region: "US, CA", bg: "#0a0a0a", fg: "#FA4616" },
  { name: "Sling TV", category: "Live", url: "https://sling.com", region: "US", bg: "#0d3b8c", fg: "#ffffff" },
  { name: "Crunchyroll", category: "Anime", url: "https://crunchyroll.com", region: "Global", bg: "#F47521", fg: "#ffffff" },
  { name: "HiDive", category: "Anime", url: "https://hidive.com", region: "US, UK, CA", bg: "#00AEEF", fg: "#ffffff" },
  { name: "Viki", category: "K-Drama", url: "https://viki.com", region: "Global", bg: "#1a1a2e", fg: "#1CC6E8" },
  { name: "Kocowa", category: "K-Drama", url: "https://kocowa.com", region: "Americas", bg: "#111111", fg: "#E4007C" },
  { name: "JioCinema", category: "Regional", url: "https://jiocinema.com", region: "India", bg: "#2a0845", fg: "#E1127A" },
  { name: "IrokoTV", category: "Regional", url: "https://irokotv.com", region: "Africa", bg: "#0b0b0b", fg: "#E62429" },
  { name: "Shahid VIP", category: "Regional", url: "https://shahid.mbc.net", region: "Middle East", bg: "#0b1a2c", fg: "#00C389" },
];

const slugs: Record<string, string> = {"Netflix": "netflix", "Disney+": "disney", "Prime Video": "prime", "Hulu": "hulu", "Apple TV+": "apple", "Tubi": "tubi", "Pluto TV": "pluto", "Plex": "plex", "Roku Channel": "roku", "FuboTV": "fubo", "Sling TV": "sling", "Crunchyroll": "crunchyroll", "HiDive": "hidive", "Viki": "viki", "Kocowa": "kocowa", "JioCinema": "jiocinema", "Shahid VIP": "shahid", "YouTube TV": "youtube", "IrokoTV": "iroko"};

/** Streaming Universe rail — tapping a service filters the catalog to that service. */
const StreamingBrandsRow = () => (
  <section className="px-4 md:px-6 py-4">
    <div className="flex items-baseline justify-between mb-2">
      <h2 className="text-foreground text-sm font-bold tracking-tight">Streaming Universe</h2>
      <span className="text-[10px] text-muted-foreground">{STREAMING_UNIVERSE.length} services</span>
    </div>
    <div className="flex gap-2.5 overflow-x-auto scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
      {STREAMING_UNIVERSE.map((b) => (
        <Link
          key={b.name}
          to={`/search?provider=${slugs[b.name] || ""}`}
          className="group flex-shrink-0 w-[128px] h-[72px] rounded-xl overflow-hidden border border-border relative grid place-items-center transition-transform hover:scale-[1.04]"
          style={{ background: b.bg }}
          aria-label={`${b.name} (${b.region})`}
        >
          <span className="px-2 text-center text-[13px] leading-tight font-extrabold uppercase tracking-[0.08em]" style={{ color: b.fg }}>
            {b.name}
          </span>
          <span className="absolute bottom-1 left-1.5 text-[8px] font-semibold uppercase tracking-wide opacity-70" style={{ color: b.fg }}>
            {b.category}
          </span>
        </Link>
      ))}
    </div>
  </section>
);

export default StreamingBrandsRow;

// Used by search to translate a provider slug into a TMDB watch-provider id.
export const BRAND_PROVIDER_MAP: Record<string, { label: string; providerId: number }> = {
  netflix: { label: "Netflix", providerId: 8 },
  prime: { label: "Prime Video", providerId: 9 },
  tubi: { label: "Tubi", providerId: 73 },
  disney: { label: "Disney+", providerId: 337 },
  hulu: { label: "Hulu", providerId: 15 },
  apple: { label: "Apple TV+", providerId: 350 },
  crunchyroll: { label: "Crunchyroll", providerId: 283 },
  pluto: { label: "Pluto TV", providerId: 300 },
  plex: { label: "Plex", providerId: 538 },
  roku: { label: "Roku Channel", providerId: 207 },
  fubo: { label: "FuboTV", providerId: 257 },
  sling: { label: "Sling TV", providerId: 299 },
  hidive: { label: "HiDive", providerId: 430 },
  viki: { label: "Viki", providerId: 444 },
  kocowa: { label: "Kocowa", providerId: 464 },
  jiocinema: { label: "JioCinema", providerId: 220 },
  shahid: { label: "Shahid VIP", providerId: 1715 },
  youtube: { label: "YouTube", providerId: 192 },
  iroko: { label: "IrokoTV", providerId: 0 },
};
