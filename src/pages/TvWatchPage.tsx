import { useEffect, useLayoutEffect } from "react";
import { ChevronDown, Star } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import Footer from "@/components/Footer";
import MoviePlayer from "@/components/MoviePlayer";
import SEO from "@/components/SEO";
import TmdbRow from "@/components/TmdbRow";
import { recordContinue } from "@/components/TmdbContinueRow";
import { useTrendingTv, useTvDetail, useTvSeason } from "@/hooks/useTmdb";
import { img } from "@/lib/tmdb";
import { useSafeBack } from "@/hooks/useSafeBack";
import InlineAdRow from "@/components/InlineAdRow";

const selectCls = "h-11 appearance-none rounded-full border border-foreground/15 bg-background/70 pl-4 pr-9 text-sm font-semibold text-foreground outline-none backdrop-blur focus-visible:ring-4 focus-visible:ring-primary sm:h-12 sm:text-base max-w-[220px]";

const TvWatchPage = () => {
  const { tmdbId, season, episode } = useParams<{ tmdbId: string; season: string; episode: string }>();
  const navigate = useNavigate();
  const goBack = useSafeBack();
  const { data } = useTvDetail(tmdbId);
  const seasonNum = Number(season || 1);
  const episodeNum = Number(episode || 1);
  const seasonQuery = useTvSeason(tmdbId, seasonNum);
  const seasons = (data?.seasons || []).filter((s: any) => s.season_number > 0);
  const episodes = seasonQuery.data?.episodes || [];
  const prevEp = episodes.find((e: any) => e.episode_number === episodeNum - 1);
  const nextEp = episodes.find((e: any) => e.episode_number === episodeNum + 1);
  const current = episodes.find((e: any) => e.episode_number === episodeNum);
  const trending = useTrendingTv();

  useLayoutEffect(() => { window.scrollTo(0, 0); }, [tmdbId]);
  useEffect(() => {
    if (!data) return;
    recordContinue({ id: data.id, type: "tv", title: data.name, poster_path: data.poster_path, backdrop_path: data.backdrop_path, season: seasonNum, episode: episodeNum, progress: 5 });
  }, [data, seasonNum, episodeNum]);

  const go = (s: number, e: number) => navigate(`/watch/tv/${tmdbId}/${s}/${e}`, { replace: true });

  const controls = (
    <>
      {seasons.length > 0 && (
        <label className="relative">
          <span className="sr-only">Season</span>
          <select value={seasonNum} onChange={(e) => go(Number(e.target.value), 1)} className={selectCls}>
            {seasons.map((s: any) => <option key={s.id} value={s.season_number}>Season {s.season_number}</option>)}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/70" />
        </label>
      )}
      {episodes.length > 0 && (
        <label className="relative">
          <span className="sr-only">Episode</span>
          <select value={episodeNum} onChange={(e) => go(seasonNum, Number(e.target.value))} className={selectCls}>
            {episodes.map((e: any) => <option key={e.id} value={e.episode_number}>E{e.episode_number} · {e.name || `Episode ${e.episode_number}`}</option>)}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/70" />
        </label>
      )}
    </>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO title={data ? `${data.name} S${seasonNum}E${episodeNum} – Cinider` : "Watch TV – Cinider"} description={data?.overview?.slice(0, 160) || "Stream TV episodes in HD on Cinider."} type="video.episode" />

      <MoviePlayer
        tmdbId={tmdbId || ""}
        type="tv"
        season={seasonNum}
        episode={episodeNum}
        title={data?.name}
        year={(data?.first_air_date || "").slice(0, 4)}
        subtitle={`S${seasonNum} · E${episodeNum}${current?.name ? ` · ${current.name}` : ""}`}
        onBack={goBack}
        extraControls={controls}
        onPrev={prevEp ? () => go(seasonNum, episodeNum - 1) : undefined}
        onNext={nextEp ? () => go(seasonNum, episodeNum + 1) : undefined}
        nextItem={nextEp ? { title: nextEp.name, subtitle: `E${nextEp.episode_number}` } : null}
      />

      {data && (
        <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-8">
          <h2 className="text-2xl font-bold lg:text-4xl">{data.name}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground lg:text-base">
            <span>Season {seasonNum}</span><span>Episode {episodeNum}</span>
            {data.vote_average > 0 && <span className="flex items-center gap-1 text-accent"><Star className="h-4 w-4 fill-current" /> {data.vote_average.toFixed(1)}</span>}
          </div>
          {(current?.overview || data.overview) && <p className="mt-4 max-w-4xl text-base leading-7 text-foreground/80 lg:text-lg">{current?.overview || data.overview}</p>}

          {episodes.length > 0 && (
            <div className="mt-6 flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {episodes.map((e: any) => {
                const active = e.episode_number === episodeNum;
                return (
                  <button key={e.id} onClick={() => go(seasonNum, e.episode_number)} className={`relative aspect-video w-48 shrink-0 overflow-hidden rounded-lg bg-muted text-left outline-none focus-visible:ring-4 focus-visible:ring-primary ${active ? "ring-2 ring-primary" : ""}`}>
                    {e.still_path && <img src={img(e.still_path, "w300")} alt="" loading="lazy" className="h-full w-full object-cover" />}
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/95 to-transparent p-2 text-sm font-semibold">E{e.episode_number} · {e.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      <InlineAdRow slot={15} className="px-4" />

      <div className="mx-auto w-full max-w-[1720px] space-y-1 pb-6">
        <TmdbRow title="Trending TV" items={trending.data} isLoading={trending.isLoading} type="tv" />
      </div>
      <Footer />
    </div>
  );
};

export default TvWatchPage;
