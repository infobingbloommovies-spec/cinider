import { useEffect, useLayoutEffect } from "react";
import { Star } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Footer from "@/components/Footer";
import MoviePlayer from "@/components/MoviePlayer";
import SEO from "@/components/SEO";
import TmdbRow from "@/components/TmdbRow";
import { recordContinue } from "@/components/TmdbContinueRow";
import { useMovieDetail, useMovieRecommendations, useMovieSimilar, useTrendingMovies } from "@/hooks/useTmdb";
import { img } from "@/lib/tmdb";
import { publicAsset } from "@/lib/publicAsset";
import { useSafeBack } from "@/hooks/useSafeBack";
import InlineAdRow from "@/components/InlineAdRow";

const MovieWatchPage = () => {
  const { tmdbId } = useParams<{ tmdbId: string }>();
  const navigate = useNavigate();
  const goBack = useSafeBack();
  const { data } = useMovieDetail(tmdbId);
  const similar = useMovieSimilar(tmdbId);
  const recommended = useMovieRecommendations(tmdbId);
  const trending = useTrendingMovies();
  const suggestions = (similar.data && similar.data.length > 0 ? similar.data : recommended.data) || [];
  const cast = (data?.credits?.cast || []).slice(0, 12);

  useLayoutEffect(() => { window.scrollTo(0, 0); }, [tmdbId]);

  useEffect(() => {
    if (!data) return;
    recordContinue({ id: data.id, type: "movie", title: data.title, poster_path: data.poster_path, backdrop_path: data.backdrop_path, progress: 5 });
  }, [data]);

  const year = (data?.release_date || "").slice(0, 4);
  const next = suggestions[0];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO title={data ? `Watch ${data.title} – Cinider` : "Watch Movie – Cinider"} description={data?.overview?.slice(0, 160) || "Stream movies in HD on Cinider."} type="video.movie" />

      <MoviePlayer
        tmdbId={tmdbId || ""}
        type="movie"
        title={data?.title}
        year={year}
        subtitle={data?.runtime ? `${data.runtime} min` : undefined}
        onBack={goBack}
        onNext={next ? () => navigate(`/watch/movie/${next.id}`) : undefined}
        nextItem={next ? { title: next.title } : null}
      />

      {data && (
        <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-8">
          <h2 className="text-2xl font-bold lg:text-4xl">{data.title}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground lg:text-base">
            {year && <span>{year}</span>}
            {data.runtime && <span>{data.runtime} min</span>}
            {data.vote_average > 0 && <span className="flex items-center gap-1 text-accent"><Star className="h-4 w-4 fill-current" /> {data.vote_average.toFixed(1)}</span>}
            {(data.genres || []).slice(0, 3).map((g: any) => <span key={g.id}>{g.name}</span>)}
          </div>
          {data.overview && <p className="mt-4 max-w-4xl text-base leading-7 text-foreground/80 lg:text-lg">{data.overview}</p>}
          {cast.length > 0 && (
            <div className="mt-6 flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
              {cast.map((p: any) => (
                <Link key={p.credit_id || p.id} to={`/search?q=${encodeURIComponent(p.name)}`} className="flex w-24 shrink-0 flex-col items-center rounded-lg p-1 text-center outline-none focus-visible:ring-4 focus-visible:ring-primary">
                  <span className="h-16 w-16 overflow-hidden rounded-full bg-muted"><img src={img(p.profile_path, "w200") || publicAsset("placeholder.svg")} alt="" loading="lazy" className="h-full w-full object-cover" /></span>
                  <span className="mt-1 w-full truncate text-sm font-semibold">{p.name}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      <InlineAdRow slot={14} className="px-4" />

      <div className="mx-auto w-full max-w-[1720px] space-y-1 pb-6">
        <TmdbRow title="More like this" items={suggestions} isLoading={similar.isLoading} type="movie" />
        <TmdbRow title="Trending Movies" items={trending.data} isLoading={trending.isLoading} type="movie" />
      </div>
      <Footer />
    </div>
  );
};

export default MovieWatchPage;
