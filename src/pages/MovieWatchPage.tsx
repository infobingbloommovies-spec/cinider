import { useEffect, useLayoutEffect, useState } from "react";
import { ArrowLeft, Play, Star } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import Footer from "@/components/Footer";
import InlineAdRow from "@/components/InlineAdRow";
import MoviePlayer, { ServerId } from "@/components/MoviePlayer";
import SEO from "@/components/SEO";
import TheaterAdRail from "@/components/TheaterAdRail";
import TmdbRow from "@/components/TmdbRow";
import WatchRecommendationRail from "@/components/WatchRecommendationRail";
import { recordContinue } from "@/components/TmdbContinueRow";
import {
  useMovieDetail,
  useMovieRecommendations,
  useMovieSimilar,
  usePopularMovies,
  useTopRatedMovies,
  useTrendingMovies,
} from "@/hooks/useTmdb";
import { img } from "@/lib/tmdb";
import { useTheaterRemoteNavigation } from "@/hooks/useTheaterRemoteNavigation";

const MovieWatchPage = () => {
  const { tmdbId } = useParams<{ tmdbId: string }>();
  const { data } = useMovieDetail(tmdbId);
  const similar = useMovieSimilar(tmdbId);
  const recommended = useMovieRecommendations(tmdbId);
  const trending = useTrendingMovies();
  const popular = usePopularMovies();
  const topRated = useTopRatedMovies();
  const suggestions = (similar.data && similar.data.length > 0 ? similar.data : recommended.data) || [];
  const cast = (data?.credits?.cast || []).slice(0, 12);
  const [server, setServer] = useState<ServerId>("moviebox");
  useTheaterRemoteNavigation();

  useLayoutEffect(() => { window.scrollTo(0, 0); }, []);

  useEffect(() => {
    if (!data) return;
    recordContinue({
      id: data.id,
      type: "movie",
      title: data.title,
      poster_path: data.poster_path,
      backdrop_path: data.backdrop_path,
      progress: 5,
    });
  }, [data]);

  const year = (data?.release_date || "").slice(0, 4);
  const recommendationItems = suggestions.slice(0, 12).map((movie: any) => ({
    id: movie.id,
    href: `/watch/movie/${movie.id}`,
    title: movie.title,
    image: img(movie.backdrop_path || movie.poster_path, "w300"),
    meta: `${(movie.release_date || "").slice(0, 4)}${movie.vote_average ? ` · ★ ${movie.vote_average.toFixed(1)}` : ""}`,
  }));

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO
        title={data ? `Watch ${data.title} – Cinider` : "Watch Movie – Cinider"}
        description={data?.overview?.slice(0, 160) || "Stream movies in HD on Cinider."}
        type="video.movie"
      />

      <div className="flex-1">
        <header className="sticky top-0 z-30 flex h-12 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur">
          <Link
            to={tmdbId ? `/movie/${tmdbId}` : "/home"}
            aria-label="Back to movie details"
            className="grid h-9 w-9 place-items-center rounded-full outline-none transition hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="truncate text-sm font-semibold lg:text-base">{data?.title || "Watch"}</h1>
        </header>

        <div className="mx-auto w-full max-w-[1720px] lg:grid lg:grid-cols-[200px_minmax(0,1fr)_320px] lg:items-start lg:gap-8 lg:px-8 lg:py-7 xl:grid-cols-[220px_minmax(0,1fr)_340px] xl:gap-10">
          <TheaterAdRail />

          <main className="min-w-0">
            <div className="w-full md:mx-auto md:max-w-3xl lg:max-w-none">
              <div className="overflow-hidden lg:rounded-lg lg:border lg:border-border lg:shadow-2xl">
                <MoviePlayer
                  tmdbId={tmdbId || ""}
                  type="movie"
                  serverId={server}
                  onServerChange={setServer}
                  title={data?.title}
                  year={year}
                  poster={data?.poster_path ? img(data.poster_path, "w500") : null}
                  backdrop={data?.backdrop_path ? img(data.backdrop_path, "w780") : null}
                  onNext={suggestions[0] ? () => { window.location.href = `/watch/movie/${suggestions[0].id}`; } : undefined}
                  nextItem={suggestions[0] ? {
                    title: suggestions[0].title,
                    poster: suggestions[0].poster_path ? img(suggestions[0].poster_path, "w200") : null,
                    subtitle: (suggestions[0].release_date || "").slice(0, 4),
                  } : null}
                />
              </div>
            </div>

            {data && (
              <div className="px-4 pb-5 md:mx-auto md:max-w-3xl lg:max-w-none lg:px-0 lg:pt-2">
                <section className="pt-4 lg:pt-6">
                  <h2 className="text-lg font-bold lg:text-3xl xl:text-4xl">{data.title}</h2>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground lg:text-sm">
                    {year && <span>{year}</span>}
                    {data.runtime && <span>{data.runtime} min</span>}
                    {data.vote_average > 0 && (
                      <span className="flex items-center gap-1 text-accent">
                        <Star className="h-4 w-4 fill-current" /> {data.vote_average.toFixed(1)}
                      </span>
                    )}
                    {(data.genres || []).slice(0, 3).map((genre: any) => <span key={genre.id}>{genre.name}</span>)}
                  </div>
                </section>

                <section className="mt-5 lg:grid lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-10">
                  {data.overview && (
                    <div>
                      <h3 className="mb-2 text-xs font-bold uppercase text-muted-foreground">Synopsis</h3>
                      <p className="text-sm leading-relaxed text-foreground/75 lg:text-base lg:leading-7">{data.overview}</p>
                    </div>
                  )}
                  {cast.length > 0 && (
                    <div className="mt-5 lg:mt-0">
                      <h3 className="mb-2 text-xs font-bold uppercase text-muted-foreground">Cast</h3>
                      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide lg:block lg:space-y-2 lg:overflow-visible">
                        {cast.slice(0, 6).map((person: any) => (
                          <Link
                            key={person.credit_id || person.id}
                            to={`/search?q=${encodeURIComponent(person.name)}`}
                            className="group flex w-20 shrink-0 flex-col items-center outline-none lg:w-full lg:flex-row lg:gap-3 lg:text-left focus-visible:text-primary"
                          >
                            <span className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-muted lg:h-11 lg:w-11">
                              <img src={img(person.profile_path, "w200") || "/placeholder.svg"} alt="" loading="lazy" className="h-full w-full object-cover" />
                            </span>
                            <span className="min-w-0 text-center lg:text-left">
                              <span className="mt-1 block truncate text-xs font-semibold group-hover:text-primary lg:mt-0 lg:text-sm">{person.name}</span>
                              {person.character && <span className="hidden truncate text-xs text-muted-foreground lg:block">{person.character}</span>}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </section>

                <section className="mt-5 lg:hidden">
                  <h3 className="mb-2 text-xs font-semibold">You May Also Like</h3>
                  <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-hide">
                    {suggestions.slice(0, 20).map((movie: any) => (
                      <Link key={movie.id} to={`/watch/movie/${movie.id}`} className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                        {(movie.backdrop_path || movie.poster_path) && <img src={img(movie.backdrop_path || movie.poster_path, "w300")} alt={movie.title} loading="lazy" className="h-full w-full object-cover" />}
                        <span className="absolute bottom-1 right-1 grid h-5 w-5 place-items-center rounded-full bg-primary text-primary-foreground"><Play className="h-2.5 w-2.5 fill-current" /></span>
                      </Link>
                    ))}
                  </div>
                </section>

                <div className="mt-5 -mx-4 lg:hidden"><InlineAdRow count={4} /></div>
              </div>
            )}
          </main>

          <WatchRecommendationRail title="Recommended" items={recommendationItems} />
        </div>

        <div className="mx-auto mt-4 w-full max-w-[1720px] space-y-1 pb-6 lg:mt-8">
          <TmdbRow title="Trending Now" items={trending.data} isLoading={trending.isLoading} type="movie" />
          <TmdbRow title="Popular Movies" items={popular.data} isLoading={popular.isLoading} type="movie" />
          <TmdbRow title="Top Rated" items={topRated.data} isLoading={topRated.isLoading} type="movie" ranked />
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default MovieWatchPage;