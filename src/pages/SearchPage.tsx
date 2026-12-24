import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search, ArrowLeft, Loader2, Flame, Star, Play } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import TvKeyboard from "@/components/TvKeyboard";
import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";

import InlineAdRow from "@/components/InlineAdRow";
import { BRAND_PROVIDER_MAP } from "@/components/StreamingBrandsRow";
import { publicAsset } from "@/lib/publicAsset";

import {
  searchMovies,
  searchTv,
  searchMulti,
  discoverMovies,
  discoverTv,
  GENRES,
  img,
  tmdb,
  type TmdbItem,
  kidsFilter,
} from "@/lib/tmdb";

type ResultItem = TmdbItem & { _type: "movie" | "tv"; _bucket: FilterKey };
type FilterKey = "all" | "movies" | "anime" | "series" | "tv";

const FILTERS: { label: string; value: FilterKey }[] = [
  { label: "All", value: "all" },
  { label: "Movies", value: "movies" },
  { label: "Anime", value: "anime" },
  { label: "Series", value: "series" },
  { label: "TV Shows", value: "tv" },
];

const isAnime = (item: TmdbItem) =>
  item.genre_ids?.includes(GENRES.animation) && (item as any).original_language === "ja";

const SponsoredLabel = () => (
  <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
    Sponsored
  </p>
);

const SkeletonRow = () => (
  <div
    className="flex w-full animate-pulse items-center gap-3 rounded-xl border border-border bg-card p-2"
  >
    <div className="w-[58px] h-[82px] rounded-lg bg-white/5 flex-shrink-0" />
    <div className="flex-1 space-y-2">
      <div className="h-3 w-3/4 rounded bg-white/10" />
      <div className="h-2.5 w-1/3 rounded bg-white/10" />
      <div className="h-2.5 w-1/4 rounded bg-white/10" />
    </div>
  </div>
);

const BrandedLoadingState = ({ label = "Loading…" }: { label?: string }) => (
  <div className="space-y-2 pb-4">
    <div className="flex flex-col items-center justify-center gap-2 py-4">
      <img src={publicAsset("logo-compact.png")} alt="Cinider" className="h-12 w-12 animate-pulse rounded-xl" />
      <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">{label}</p>
    </div>
    {Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)}
  </div>
);


const useDebounced = <T,>(value: T, delay = 250) => {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
};

/**
 * Look up the top matching person by name and merge their movie/tv credits.
 * Returns empty lists when the query doesn't match a real person so short or
 * generic queries don't derail regular title search.
 */
async function fetchPersonFilmography(query: string): Promise<{ movies: TmdbItem[]; tv: TmdbItem[] }> {
  try {
    const q = query.trim();
    if (q.length < 3 || !/\s|^[A-Z]/.test(q)) return { movies: [], tv: [] };
    const searchRes: any = await tmdb(`/search/person`, { query: q, include_adult: "false" });
    const person = (searchRes?.results || []).find((p: any) => (p.known_for_department || "").toLowerCase() === "acting")
      || searchRes?.results?.[0];
    if (!person?.id) return { movies: [], tv: [] };
    const credits: any = await tmdb(`/person/${person.id}/combined_credits`);
    const cast = credits?.cast || [];
    const movies = cast
      .filter((c: any) => c.media_type === "movie")
      .sort((a: any, b: any) => (b.popularity || 0) - (a.popularity || 0))
      .slice(0, 24)
      .map((c: any) => ({ ...c, media_type: "movie" } as TmdbItem));
    const tv = cast
      .filter((c: any) => c.media_type === "tv")
      .sort((a: any, b: any) => (b.popularity || 0) - (a.popularity || 0))
      .slice(0, 24)
      .map((c: any) => ({ ...c, title: c.name, media_type: "tv" } as TmdbItem));
    return { movies, tv };
  } catch {
    return { movies: [], tv: [] };
  }
}

const ResultRow = ({ item, onClick }: { item: ResultItem; onClick: () => void }) => {
  const title = (item as any).title || (item as any).name || "Untitled";
  const date = (item as any).release_date || (item as any).first_air_date || "";
  const poster = item.poster_path || item.backdrop_path;
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl border border-border bg-card p-2 text-left transition-colors hover:border-primary/25 hover:bg-secondary/70"
    >
      <div className="relative h-[82px] w-[58px] flex-shrink-0 overflow-hidden rounded-lg bg-background">
        {poster ? (
          <img src={img(poster, "w200")} alt={title} loading="lazy" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full grid place-items-center text-white/25 text-[9px]">No art</div>
        )}
        <span className="absolute bottom-1 right-1 grid h-5 w-5 place-items-center rounded-full bg-primary">
          <Play className="w-2.5 h-2.5 text-white fill-white" />
        </span>
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="truncate text-[13px] font-bold text-foreground">{title}</h3>
        <p className="mt-0.5 text-[10.5px] text-muted-foreground">
          {item._type === "tv" ? "Series" : "Movie"}{date ? ` · ${date.slice(0, 4)}` : ""}
        </p>
        {!!item.vote_average && (
          <p className="text-[10.5px] text-amber-400 mt-0.5 flex items-center gap-1">
            <Star className="w-3 h-3 fill-amber-400" /> {item.vote_average.toFixed(1)}
          </p>
        )}
        {item.overview && (
          <p className="mt-1 line-clamp-2 text-[10px] text-muted-foreground">{item.overview}</p>
        )}
      </div>
    </button>
  );
};

const ExploreCard = ({ item, onClick }: { item: ResultItem; onClick: () => void }) => {
  const title = (item as any).title || (item as any).name || "Untitled";
  const date = (item as any).release_date || (item as any).first_air_date || "";
  const poster = item.poster_path || item.backdrop_path;
  return (
    <button
      onClick={onClick}
      className="overflow-hidden rounded-xl border border-border bg-card text-left transition duration-200 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_14px_34px_hsl(var(--primary)/0.16)]"
    >
      <div className="relative aspect-[2/3] w-full bg-background">
        {poster ? (
          <img src={img(poster, "w300")} alt={title} loading="lazy" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full grid place-items-center text-white/25 text-[9px]">No art</div>
        )}
        <span className="absolute bottom-1 right-1 grid h-5 w-5 place-items-center rounded-full bg-primary">
          <Play className="w-2.5 h-2.5 text-white fill-white" />
        </span>
        {!!item.vote_average && (
          <span className="absolute top-1 left-1 flex items-center gap-0.5 px-1 py-0.5 rounded bg-black/70 text-[9px] font-semibold text-amber-400">
            <Star className="w-2.5 h-2.5 fill-amber-400" /> {item.vote_average.toFixed(1)}
          </span>
        )}
      </div>
      <div className="p-2">
        <h3 className="line-clamp-1 text-[11px] font-bold leading-tight text-foreground">{title}</h3>
        <p className="mt-0.5 line-clamp-1 text-[9.5px] text-muted-foreground">
          {item._type === "tv" ? "Series" : "Movie"}{date ? ` · ${date.slice(0, 4)}` : ""}
        </p>
      </div>
    </button>
  );
};

const SearchPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  const providerSlug = searchParams.get("provider") || "";
  const provider = providerSlug ? BRAND_PROVIDER_MAP[providerSlug] : undefined;
  const [query, setQuery] = useState(initialQ);
  const [searchQuery, setSearchQuery] = useState(initialQ);
  const [filter, setFilter] = useState<FilterKey>("all");

  const debouncedQuery = useDebounced(query, 300);

  // Results update live as the user types (keyboard or remote) — no dropdown.
  useEffect(() => {
    const q = debouncedQuery.trim();
    setSearchQuery(q);
    setSearchParams(q ? { q } : {}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery]);

  const { data: results = [], isFetching } = useQuery<ResultItem[]>({
    queryKey: ["mixed-search", searchQuery, provider?.providerId ?? 0],
    queryFn: async () => {
      const discoverArgs: any = provider?.providerId
        ? { with_watch_providers: provider.providerId, watch_region: "US" }
        : {};
      // When searching by text, also look up people so that queries like
      // "Tom Hanks" or "Zendaya" return that actor's filmography.
      const q = searchQuery.trim();
      const [movies, tv, personFilmography] = await Promise.all([
        q ? searchMovies(searchQuery) : discoverMovies(discoverArgs),
        q ? searchTv(searchQuery) : discoverTv(discoverArgs),
        q ? fetchPersonFilmography(q) : Promise.resolve<{ movies: TmdbItem[]; tv: TmdbItem[] }>({ movies: [], tv: [] }),
      ]);
      // Merge person credits into their respective buckets, deduped by id.
      const seen = new Set<string>();
      const dedup = (list: TmdbItem[], t: "movie" | "tv") =>
        list.filter((x) => {
          const k = `${t}-${x.id}`;
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        });
      const mergedMovies = kidsFilter(dedup([...movies, ...personFilmography.movies], "movie"));
      const mergedTv = kidsFilter(dedup([...tv, ...personFilmography.tv], "tv"));
      const decorated: ResultItem[] = [
        ...mergedMovies.map((m) => {
          let bucket: FilterKey = "movies";
          if (isAnime(m)) bucket = "anime";
          return { ...m, _type: "movie" as const, _bucket: bucket };
        }),
        ...mergedTv.map((t) => {
          let bucket: FilterKey = "tv";
          if (isAnime(t)) bucket = "anime";
          else bucket = "series";
          return { ...t, _type: "tv" as const, _bucket: bucket };
        }),
      ];
      return decorated.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
    },
    staleTime: 1000 * 60 * 10,
  });

  // Related fallback when a query yields no exact hits — searches with the
  // first meaningful token so users still see relevant results.
  const { data: related = [] } = useQuery<ResultItem[]>({
    queryKey: ["related-search", searchQuery],
    enabled: !!searchQuery.trim() && results.length === 0 && !isFetching,
    queryFn: async () => {
      const token = searchQuery.trim().split(/\s+/).filter((t) => t.length > 2)[0] || searchQuery.trim();
      const multi = await searchMulti(token);
      return multi
        .filter((r: any) => r.media_type === "movie" || r.media_type === "tv")
        .slice(0, 12)
        .map((r: any) => ({ ...r, _type: r.media_type, _bucket: "all" as FilterKey }));
    },
    staleTime: 1000 * 60 * 10,
  });

  // Top searches / trending suggestions for empty state
  const { data: trending = [] } = useQuery({
    queryKey: ["search-trending"],
    queryFn: async () => {
      const [m, t] = await Promise.all([discoverMovies({}), discoverTv({})]);
      return [
        ...m.slice(0, 8).map((x) => ({ ...x, _type: "movie" as const })),
        ...t.slice(0, 8).map((x) => ({ ...x, _type: "tv" as const })),
      ];
    },
    staleTime: 1000 * 60 * 30,
  });

  const filtered = useMemo(() => results.filter((r) => {
    if (filter === "all") return true;
    if (filter === "tv") return r._type === "tv";
    return r._bucket === filter;
  }), [results, filter]);

  const handleSearch = (q: string) => {
    setSearchQuery(q.trim());
    setSearchParams(q.trim() ? { q: q.trim() } : {});
  };

  const openItem = (item: ResultItem) =>
    navigate(item._type === "tv" ? `/tv/${item.id}` : `/movie/${item.id}`);

  const showExplore = !searchQuery;
  const headerTitle = provider ? `${provider.label} picks` : "Trending now";

  return (
    <AppLayout>
      <SEO
        title={searchQuery ? `${searchQuery} – Search – Cinider` : "Explore – Cinider"}
        description={searchQuery ? `Search results for "${searchQuery}" on Cinider.` : "Explore movies, TV series, anime and animation on Cinider."}
      />
      <div className="min-h-[calc(100vh-3rem)] bg-background px-4 pb-12 pt-5 text-foreground sm:px-6 lg:px-10">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-6 md:grid-cols-[minmax(250px,0.7fr)_minmax(0,1.5fr)] md:gap-10">
          <aside className="order-2 min-w-0 md:order-1">
            <div className="sticky top-20 hidden rounded-2xl border border-border bg-card/80 p-3 md:block">
              <div className="mb-3 flex items-center gap-2">
                <h2 className="text-sm font-bold text-foreground">TV Keyboard</h2>
              </div>
              <TvKeyboard value={query} onChange={setQuery} onSearch={() => handleSearch(query)} />
            </div>
          </aside>

          <main className="order-1 min-w-0 md:order-2">
            <div className="flex items-center gap-3">
              <button onClick={() => navigate(-1)} aria-label="Go back" className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-foreground/80 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                <ArrowLeft className="h-5 w-5" />
              </button>
              <form
                onSubmit={(e) => { e.preventDefault(); handleSearch(query); }}
                className="flex h-12 min-w-0 flex-1 items-center overflow-hidden rounded-full border border-border bg-card focus-within:border-primary"
              >
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search movies, anime and TV"
                  aria-label="Search movies, anime and TV"
                  className="h-full min-w-0 flex-1 bg-transparent px-5 text-base text-foreground outline-none placeholder:text-muted-foreground"
                />
                {isFetching && <Loader2 className="mr-3 h-5 w-5 animate-spin text-muted-foreground" />}
                <button type="submit" aria-label="Search" className="grid h-full w-16 shrink-0 place-items-center border-l border-border bg-secondary text-foreground hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary">
                  <Search className="h-5 w-5" />
                </button>
              </form>
            </div>

            <div className="mt-7 flex items-center gap-2">
              <Flame className="h-5 w-5 fill-primary text-primary" />
              <h1 className="text-xl font-bold">{searchQuery ? `Results for “${searchQuery}”` : headerTitle}</h1>
            </div>

            <div className="my-4 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {FILTERS.map((f) => (
                <button
                  key={f.value}
                  onClick={() => setFilter(f.value)}
                  aria-pressed={filter === f.value}
                  className={`shrink-0 rounded-lg px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${filter === f.value ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {showExplore && isFetching && filtered.length === 0 && (
              <BrandedLoadingState label="Loading trending" />
            )}

            {showExplore && filtered.length > 0 && (
              <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {filtered.slice(0, 18).map((item) => (
                  <ExploreCard key={`trending-${item._type}-${item.id}`} item={item} onClick={() => openItem(item)} />
                ))}
              </div>
            )}

            {!showExplore && (isFetching ? (
              <BrandedLoadingState label="Searching" />
            ) : filtered.length === 0 ? (
              <div className="py-8 flex flex-col items-center text-center">
                <img src={publicAsset("logo-compact.png")} alt="" className="h-14 w-14 mb-3 rounded-xl opacity-90" />
                <p className="text-sm font-semibold text-foreground">No exact matches</p>
                <p className="mt-1 mb-5 text-xs text-muted-foreground">
                  {related.length > 0 ? `Showing related results for "${searchQuery}"` : `Nothing matches "${searchQuery}". Here's what's trending.`}
                </p>
                {(related.length > 0 ? related : trending).length > 0 && (
                  <div className="w-full text-left">
                    <h3 className="mb-2 text-[11px] font-semibold text-foreground/80">
                      {related.length > 0 ? "Related results" : "You might like"}
                    </h3>
                    <div className="space-y-2">
                      {((related.length > 0 ? related : trending) as any[]).slice(0, 12).map((m: any) => (
                        <ResultRow key={`sgg-${m._type}-${m.id}`} item={{ ...m, _bucket: "all" }} onClick={() => navigate(m._type === "tv" ? `/tv/${m.id}` : `/movie/${m.id}`)} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <SponsoredLabel />
                <InlineAdRow slot={10} className="mb-4" />
                <p className="mb-3 text-xs text-muted-foreground">{filtered.length} result{filtered.length === 1 ? "" : "s"}</p>
                <div className="space-y-2 pb-4">
                  {filtered.map((item) => (
                    <ResultRow key={`${item._type}-${item.id}`} item={item} onClick={() => openItem(item)} />
                  ))}
                </div>
              </>
            ))}
          </main>
        </div>
      </div>
    </AppLayout>
  );
};

export default SearchPage;
