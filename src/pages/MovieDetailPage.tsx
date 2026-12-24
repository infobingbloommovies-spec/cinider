import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Star, Play, ArrowLeft, Plus, Check } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";
import TmdbRow from "@/components/TmdbRow";
import TrailerModal from "@/components/TrailerModal";
import { useMovieDetail, useMovieSimilar, useMovieRecommendations, useTrendingMovies, usePopularMovies, useTopRatedMovies } from "@/hooks/useTmdb";
import { img } from "@/lib/tmdb";
import { publicAsset } from "@/lib/publicAsset";
import DownloadButton from "@/components/DownloadButton";
import InlineAdRow from "@/components/InlineAdRow";
import { movieSchema } from "@/lib/seoSchemas";

const MovieDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useMovieDetail(id);
  const similar = useMovieSimilar(id);
  const recommendations = useMovieRecommendations(id);
  const trending = useTrendingMovies();
  const popular = usePopularMovies();
  const topRated = useTopRatedMovies();
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [inList, setInList] = useState(() => {
    try { return JSON.parse(localStorage.getItem("cinider-my-list") || "[]").some((item: { id: number }) => item.id === Number(id)); } catch { return false; }
  });

  if (isLoading || !data) {
    return (
      <AppLayout>
        <div className="relative">
          <div className="h-[55vh] md:h-[70vh] bg-card animate-pulse" />
          <div className="px-[5%] -mt-32 md:-mt-44 relative z-10 pb-8">
            <div className="flex flex-col md:flex-row gap-6 md:gap-8">
              <div className="w-40 md:w-60 aspect-[2/3] rounded-xl bg-card animate-pulse flex-shrink-0" />
              <div className="flex-1 space-y-3 pt-4">
                <div className="h-7 w-2/3 bg-card rounded animate-pulse" />
                <div className="h-3 w-1/3 bg-card rounded animate-pulse" />
                <div className="flex gap-2">
                  {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-5 w-14 bg-card rounded-full animate-pulse" />)}
                </div>
                <div className="h-3 w-full bg-card rounded animate-pulse" />
                <div className="h-3 w-5/6 bg-card rounded animate-pulse" />
                <div className="h-3 w-4/6 bg-card rounded animate-pulse" />
                <div className="flex gap-3 pt-2">
                  <div className="h-10 w-32 bg-card rounded-lg animate-pulse" />
                  <div className="h-10 w-28 bg-card rounded-lg animate-pulse" />
                </div>
              </div>
            </div>
            <div className="mt-10 space-y-3">
              <div className="h-4 w-24 bg-card rounded animate-pulse" />
              <div className="flex gap-3 overflow-hidden">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex-shrink-0 w-[90px] aspect-[2/3] bg-card rounded-lg animate-pulse" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  const backdrop = img(data.backdrop_path, "original");
  const poster = img(data.poster_path, "w500");
  const cast = (data.credits?.cast || []).slice(0, 15);
  const recs = data.recommendations?.results || [];
  const trailer = (data.videos?.results || []).find((v: any) => v.type === "Trailer" && v.site === "YouTube") ||
    (data.videos?.results || []).find((v: any) => v.site === "YouTube");
  const runtime = data.runtime ? `${Math.floor(data.runtime / 60)}h ${data.runtime % 60}m` : null;
  const year = (data.release_date || "").slice(0, 4);
  const director = (data.credits?.crew || []).find((c: any) => c.job === "Director")?.name;
  const actorNames = cast.slice(0, 6).map((c: any) => c.name);

  return (
    <AppLayout>
      <SEO
        title={`${data.title}${year ? ` (${year})` : ""} | Watch Free on Cinider`}
        description={(data.overview || `Watch ${data.title} streaming free on Cinider. Cast, reviews, trailers and more.`).slice(0, 160)}
        type="video.movie"
        image={img(data.backdrop_path, "w780") || undefined}
        jsonLd={movieSchema({
          title: data.title,
          description: data.overview,
          image: poster || undefined,
          datePublished: data.release_date,
          rating: data.vote_average,
          genres: (data.genres || []).map((g: any) => g.name),
          director,
          actors: actorNames,
        })}
      />
      <div className="relative min-h-[72vh] md:min-h-[78vh]">
        {backdrop && <img src={backdrop} alt={data.title} className="absolute inset-0 h-full w-full object-cover object-[68%_50%]" />}
        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/55 to-black/5" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/25" />
        <Link to="/home" className="absolute left-4 top-4 z-30 grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-black/45 text-white backdrop-blur-md outline-none focus-visible:ring-4 focus-visible:ring-primary">
          <ArrowLeft className="h-5 w-5" />
        </Link>

        <div className="relative z-10 flex min-h-[72vh] max-w-[800px] flex-col justify-end px-[5%] py-10 md:min-h-[78vh] md:justify-center md:pb-12">
          <h1 className="max-w-3xl text-4xl font-black uppercase leading-[0.92] tracking-[0.06em] text-white drop-shadow-2xl md:text-6xl lg:text-7xl">{data.title}</h1>
          {data.tagline && <p className="mt-3 text-sm italic text-white/70 md:text-base">{data.tagline}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold text-white/75 md:text-sm">
            {year && <span>{year}</span>}
            {runtime && <span>{runtime}</span>}
            {data.adult && <span className="border border-white/40 px-2 py-0.5">18+</span>}
            {data.vote_average > 0 && <span className="flex items-center gap-1 text-yellow-300"><Star className="h-4 w-4 fill-current" /> {data.vote_average.toFixed(1)}</span>}
          </div>
          {director && <p className="mt-4 text-xs uppercase tracking-[0.18em] text-white/55">Directed by <span className="ml-2 text-sm normal-case tracking-normal text-white/90">{director}</span></p>}
          {actorNames.length > 0 && <p className="mt-2 text-xs uppercase tracking-[0.18em] text-white/55">Starring <span className="ml-2 text-sm normal-case tracking-normal text-white/90">{actorNames.join(", ")}</span></p>}
          <p className="mt-5 max-w-2xl text-sm leading-6 text-white/80 md:text-base">{data.overview}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to={`/watch/movie/${data.id}`}
              className="inline-flex items-center gap-2 rounded-md bg-white px-7 py-3 text-sm font-black text-black outline-none transition hover:scale-[1.03] focus-visible:ring-4 focus-visible:ring-primary"
            >
              <Play className="h-4 w-4 fill-current" /> Play
            </Link>
            {trailer && (
              <button onClick={() => setTrailerKey(trailer.key)} className="inline-flex items-center gap-2 rounded-md border border-white/25 bg-black/35 px-6 py-3 text-sm font-bold text-white backdrop-blur-md outline-none hover:bg-white/10 focus-visible:ring-4 focus-visible:ring-primary">
                <Play className="h-4 w-4" /> Trailer
              </button>
            )}
            <button
              onClick={() => {
                try {
                  const list = JSON.parse(localStorage.getItem("cinider-my-list") || "[]");
                  const exists = list.some((item: { id: number }) => item.id === data.id);
                  const next = exists ? list.filter((item: { id: number }) => item.id !== data.id) : [...list, { id: data.id, type: "movie", title: data.title, poster_path: data.poster_path, backdrop_path: data.backdrop_path }];
                  localStorage.setItem("cinider-my-list", JSON.stringify(next));
                  setInList(!exists);
                } catch {}
              }}
              className="grid h-12 w-12 place-items-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur-md outline-none hover:bg-white/10 focus-visible:ring-4 focus-visible:ring-primary"
              aria-label={inList ? "Remove from My List" : "Add to My List"}
            >
              {inList ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
            </button>
            <div className="hidden md:block">
              <DownloadButton id={`movie-${data.id}`} type="movie" tmdbId={String(data.id)} title={data.title} year={year} poster={poster} backdrop={img(data.backdrop_path, "w780")} />
            </div>
          </div>
        </div>
      </div>

      <div className="px-[5%] pb-10">

          <div className="mt-8 -mx-[5%]">
            <InlineAdRow slot={11} />
          </div>

          {cast.length > 0 && (
            <section className="mt-10">
              <h2 className="text-sm md:text-base font-semibold text-foreground mb-3">Top Cast</h2>
              <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
                {cast.map((c: any) => (
                  <div key={c.cast_id || c.credit_id || c.id} className="flex-shrink-0 w-[90px]">
                    <div className="aspect-[2/3] rounded-lg overflow-hidden bg-card">
                      <img
                        src={img(c.profile_path, "w300") || publicAsset("placeholder.svg")}
                        alt={c.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="text-[11px] font-medium text-foreground mt-1 line-clamp-1">{c.name}</p>
                    <p className="text-[9px] text-muted-foreground line-clamp-1">{c.character}</p>
                  </div>
                ))}
              </div>
            </section>
          )}


          {recs.length > 0 && (
            <div className="mt-10 -mx-[5%]">
              <TmdbRow title="More Like This" items={recs} type="movie" />
            </div>
          )}
          <div className="-mx-[5%] space-y-0.5">
            <TmdbRow title="You May Also Like" items={similar.data} isLoading={similar.isLoading} type="movie" />
            <TmdbRow title="Recommended" items={recommendations.data} isLoading={recommendations.isLoading} type="movie" />
            <TmdbRow title="Fan Favorites" items={topRated.data} isLoading={topRated.isLoading} type="movie" ranked />
            <TmdbRow title="Trending Now" items={trending.data} isLoading={trending.isLoading} type="movie" />
            <TmdbRow title="Popular Movies" items={popular.data} isLoading={popular.isLoading} type="movie" />
          </div>
        </div>
      <TrailerModal videoKey={trailerKey} onClose={() => setTrailerKey(null)} />
    </AppLayout>
  );
};

export default MovieDetailPage;
