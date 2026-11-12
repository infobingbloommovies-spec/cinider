// Kids YouTube rows, loaded from public Piped mirrors (CORS-enabled), newest working mirror first.
export interface KidsVideo { id: string; title: string; thumbnail: string; channel: string; duration: number }

const MIRRORS = ["https://api.piped.private.coffee", "https://pipedapi.kavin.rocks", "https://pipedapi.adminforge.de"];

export const KIDS_SECTIONS: { title: string; query: string }[] = [
  { title: "Cartoon Favourites", query: "cartoons for kids full episodes" },
  { title: "Nursery Rhymes & Sing-Alongs", query: "cocomelon nursery rhymes" },
  { title: "Peppa Pig", query: "peppa pig full episodes" },
  { title: "Bluey", query: "bluey full episodes official" },
  { title: "Learn & Explore", query: "educational videos for kids science" },
  { title: "Paw Patrol", query: "paw patrol full episodes" },
  { title: "Super Simple Songs", query: "super simple songs kids" },
  { title: "Lego & Toy Stories", query: "lego cartoon kids" },
  { title: "Animal Adventures", query: "animals for kids documentary" },
  { title: "Bedtime Stories", query: "bedtime stories for kids animated" },
];

export async function searchKidsVideos(query: string): Promise<KidsVideo[]> {
  for (const base of MIRRORS) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 8000);
      const res = await fetch(`${base}/search?q=${encodeURIComponent(query)}&filter=videos`, { signal: ctrl.signal });
      clearTimeout(t);
      if (!res.ok) continue;
      const data = await res.json();
      const items = (data.items || [])
        .filter((v: any) => v.type === "stream" && v.url && !v.isShort && (v.duration ?? 0) > 60)
        .map((v: any) => ({
          id: String(v.url).replace("/watch?v=", ""),
          title: v.title,
          thumbnail: v.thumbnail,
          channel: v.uploaderName,
          duration: v.duration || 0,
        }));
      if (items.length) return items;
    } catch { /* try next mirror */ }
  }
  return [];
}
