import { useEffect, useLayoutEffect, useState } from "react";
import { ArrowLeft, Check, ChevronDown, Star } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import Footer from "@/components/Footer";
import InlineAdRow from "@/components/InlineAdRow";
import MoviePlayer, { ServerId } from "@/components/MoviePlayer";
import SEO from "@/components/SEO";
import TheaterAdRail from "@/components/TheaterAdRail";
import TmdbRow from "@/components/TmdbRow";
import WatchRecommendationRail from "@/components/WatchRecommendationRail";
import { recordContinue } from "@/components/TmdbContinueRow";
import { usePopularTv, useTopRatedTv, useTrendingTv, useTvDetail, useTvSeason } from "@/hooks/useTmdb";
import { img } from "@/lib/tmdb";
import { useTheaterRemoteNavigation } from "@/hooks/useTheaterRemoteNavigation";

const TvWatchPage = () => {
  const { tmdbId, season, episode } = useParams<{ tmdbId: string; season: string; episode: string }>();
  const { data } = useTvDetail(tmdbId);
  const seasonNum = Number(season || 1);
  const episodeNum = Number(episode || 1);
  const [activeSeason, setActiveSeason] = useState(seasonNum);
  const [server, setServer] = useState<ServerId>("moviebox");
  const seasonQuery = useTvSeason(tmdbId, activeSeason);
  const seasons = (data?.seasons || []).filter((item: any) => item.season_number > 0);
  const cast = (data?.credits?.cast || []).slice(0, 6);
  const trending = useTrendingTv();
  const popular = usePopularTv();
  const topRated = useTopRatedTv();
  const episodes = seasonQuery.data?.episodes || [];
  const nextEp = episodes.find((item: any) => item.episode_number === episodeNum + 1);
  useTheaterRemoteNavigation();

  useEffect(() => { setActiveSeason(seasonNum); }, [seasonNum]);
  useLayoutEffect(() => { window.scrollTo(0, 0); }, []);
  useEffect(() => {
    if (!data) return;
    recordContinue({ id: data.id, type: "tv", title: data.name, poster_path: data.poster_path, backdrop_path: data.backdrop_path, season: seasonNum, episode: episodeNum, progress: 5 });
  }, [data, seasonNum, episodeNum]);

  const episodeItems = episodes.map((item: any) => ({
    id: item.id,
    href: `/watch/tv/${data?.id || tmdbId}/${activeSeason}/${item.episode_number}`,
    title: item.name || `Episode ${item.episode_number}`,
    image: item.still_path ? img(item.still_path, "w300") : null,
    meta: `Episode ${item.episode_number}${item.runtime ? ` · ${item.runtime} min` : ""}`,
    active: activeSeason === seasonNum && item.episode_number === episodeNum,
  }));

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO title={data ? `${data.name} S${seasonNum}E${episodeNum} – Cinider` : "Watch TV – Cinider"} description={data?.overview?.slice(0, 160) || "Stream TV episodes in HD on Cinider."} type="video.episode" />
      <div className="flex-1">
        <header className="sticky top-0 z-30 flex h-12 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur">
          <Link to={tmdbId ? `/tv/${tmdbId}` : "/home"} aria-label="Back to series details" className="grid h-9 w-9 place-items-center rounded-full outline-none transition hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"><ArrowLeft className="h-5 w-5" /></Link>
          <h1 className="truncate text-sm font-semibold lg:text-base">{data ? `${data.name} · S${seasonNum} E${episodeNum}` : "Watch"}</h1>
        </header>

        <div className="mx-auto w-full max-w-[1720px] lg:grid lg:grid-cols-[200px_minmax(0,1fr)_320px] lg:items-start lg:gap-8 lg:px-8 lg:py-7 xl:grid-cols-[220px_minmax(0,1fr)_340px] xl:gap-10">
          <TheaterAdRail />
          <main className="min-w-0">
            <div className="w-full md:mx-auto md:max-w-3xl lg:max-w-none">
              <div className="overflow-hidden lg:rounded-lg lg:border lg:border-border lg:shadow-2xl">
                <MoviePlayer tmdbId={tmdbId || ""} type="tv" season={seasonNum} episode={episodeNum} serverId={server} onServerChange={setServer} title={data?.name} year={(data?.first_air_date || "").slice(0, 4)} poster={data?.poster_path ? img(data.poster_path, "w500") : null} backdrop={data?.backdrop_path ? img(data.backdrop_path, "w780") : null} onNext={nextEp ? () => { window.location.href = `/watch/tv/${tmdbId}/${seasonNum}/${episodeNum + 1}`; } : undefined} nextItem={nextEp ? { title: nextEp.name || `Episode ${nextEp.episode_number}`, poster: nextEp.still_path ? img(nextEp.still_path, "w300") : null, subtitle: `S${seasonNum} E${nextEp.episode_number}` } : null} />
              </div>
            </div>

            {data && (
              <div className="px-4 pb-5 md:mx-auto md:max-w-3xl lg:max-w-none lg:px-0 lg:pt-2">
                <section className="flex flex-wrap items-start justify-between gap-3 pt-4 lg:pt-6">
                  <div>
                    <h2 className="text-lg font-bold lg:text-3xl xl:text-4xl">{data.name}</h2>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground lg:text-sm"><span>Season {seasonNum}</span><span>Episode {episodeNum}</span>{data.vote_average > 0 && <span className="flex items-center gap-1 text-accent"><Star className="h-4 w-4 fill-current" /> {data.vote_average.toFixed(1)}</span>}</div>
                  </div>
                  {seasons.length > 0 && <SeasonPicker seasons={seasons} activeSeason={activeSeason} onChange={setActiveSeason} className="lg:hidden" />}
                </section>

                <section className="mt-5 lg:grid lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-10">
                  {data.overview && <div><h3 className="mb-2 text-xs font-bold uppercase text-muted-foreground">Synopsis</h3><p className="text-sm leading-relaxed text-foreground/75 lg:text-base lg:leading-7">{data.overview}</p></div>}
                  {cast.length > 0 && (
                    <div className="mt-5 lg:mt-0"><h3 className="mb-2 text-xs font-bold uppercase text-muted-foreground">Cast</h3><div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide lg:block lg:space-y-2 lg:overflow-visible">
                      {cast.map((person: any) => <Link key={person.credit_id || person.id} to={`/search?q=${encodeURIComponent(person.name)}`} className="group flex w-20 shrink-0 flex-col items-center outline-none lg:w-full lg:flex-row lg:gap-3 focus-visible:text-primary"><span className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-muted lg:h-11 lg:w-11"><img src={img(person.profile_path, "w200") || "/placeholder.svg"} alt="" loading="lazy" className="h-full w-full object-cover" /></span><span className="min-w-0 text-center lg:text-left"><span className="mt-1 block truncate text-xs font-semibold group-hover:text-primary lg:mt-0 lg:text-sm">{person.name}</span>{person.character && <span className="hidden truncate text-xs text-muted-foreground lg:block">{person.character}</span>}</span></Link>)}
                    </div></div>
                  )}
                </section>

                <section className="mt-5 lg:hidden"><h3 className="mb-2 text-xs font-semibold">Episodes</h3><div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-hide">
                  {seasonQuery.isLoading ? Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-[68px] w-28 shrink-0 animate-pulse rounded-md bg-muted" />) : episodes.map((item: any) => {
                    const active = activeSeason === seasonNum && item.episode_number === episodeNum;
                    return <Link key={item.id} to={`/watch/tv/${data.id}/${activeSeason}/${item.episode_number}`} className={`relative aspect-video w-28 shrink-0 overflow-hidden rounded-md bg-muted ${active ? "border border-primary" : "border border-border"}`}>{item.still_path && <img src={img(item.still_path, "w300")} alt={item.name} loading="lazy" className="h-full w-full object-cover" />}<span className="absolute left-1 top-1 text-[10px] font-bold">E{item.episode_number}</span>{active && <span className="absolute bottom-1 right-1 grid h-5 w-5 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="h-3 w-3" /></span>}</Link>;
                  })}
                </div></section>
                <div className="mt-5 -mx-4 lg:hidden"><InlineAdRow count={4} /></div>
              </div>
            )}
          </main>

          <aside className="hidden min-w-0 lg:block">
            <div className="sticky top-16">
              {seasons.length > 0 && <SeasonPicker seasons={seasons} activeSeason={activeSeason} onChange={setActiveSeason} className="mb-4 w-full" />}
              {seasonQuery.isLoading ? <div className="space-y-3">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-20 animate-pulse rounded-md bg-muted" />)}</div> : <WatchRecommendationRail title="Episodes" items={episodeItems} embedded />}
            </div>
          </aside>
        </div>

        <div className="mx-auto mt-4 w-full max-w-[1720px] space-y-1 pb-6 lg:mt-8"><TmdbRow title="Trending TV" items={trending.data} isLoading={trending.isLoading} type="tv" /><TmdbRow title="Popular Shows" items={popular.data} isLoading={popular.isLoading} type="tv" /><TmdbRow title="Top Rated" items={topRated.data} isLoading={topRated.isLoading} type="tv" ranked /></div>
      </div>
      <Footer />
    </div>
  );
};

const SeasonPicker = ({ seasons, activeSeason, onChange, className = "" }: { seasons: any[]; activeSeason: number; onChange: (season: number) => void; className?: string }) => (
  <div className={`relative ${className}`}>
    <select value={activeSeason} onChange={(event) => onChange(Number(event.target.value))} className="h-11 w-full appearance-none rounded-md border border-border bg-secondary px-3 pr-10 text-sm font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">{seasons.map((item: any) => <option key={item.id} value={item.season_number}>Season {item.season_number}</option>)}</select>
    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
  </div>
);

export default TvWatchPage;