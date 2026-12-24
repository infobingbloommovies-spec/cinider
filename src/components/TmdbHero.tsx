import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Play, Info, Star } from "lucide-react";
import { TmdbItem, img } from "@/lib/tmdb";
import { useTrendingMovies } from "@/hooks/useTmdb";

interface TmdbHeroProps {
  item?: TmdbItem;
  type?: "movie" | "tv";
  isLoading?: boolean;
}

const SLIDE_DURATION = 10000;
const FADE_OUT = 900;

/** Poster-card hero — tall rounded card with meta line, rating and Watch Now pill. */
const TmdbHero = ({ isLoading }: TmdbHeroProps) => {
  const { data } = useTrendingMovies();
  const slides = (data || []).slice(0, 5);
  const [index, setIndex] = useState(0);
  const [out, setOut] = useState(false);

  useEffect(() => {
    if (slides.length === 0) return;
    setOut(false);
    const t1 = setTimeout(() => setOut(true), SLIDE_DURATION - FADE_OUT);
    const t2 = setTimeout(() => setIndex((i) => (i + 1) % slides.length), SLIDE_DURATION);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [index, slides.length]);

  if (isLoading || slides.length === 0) {
    return (
      <div className="px-3 md:px-6 pt-2">
        <div className="w-full h-[58vh] md:h-[68vh] rounded-3xl bg-card animate-pulse" />
      </div>
    );
  }

  const item = slides[index];
  const poster = img(item.poster_path, "w780") || img(item.backdrop_path, "original");
  const backdrop = img(item.backdrop_path, "original") || poster;
  const year = (item.release_date || item.first_air_date || "").slice(0, 4);

  return (
    <section className="px-3 md:px-6 pt-2">
      <div className="relative h-[58vh] min-h-[420px] w-full overflow-hidden rounded-[1.75rem] border border-white/[0.07] bg-card shadow-[0_28px_90px_-42px_hsl(var(--primary)/0.32)] md:h-[68vh] md:min-h-[560px]">
        {/* Mobile: poster, Desktop: backdrop */}
        <img
          key={`p-${item.id}`}
          src={poster}
          alt={item.title}
          width={780}
          height={1170}
          fetchPriority="high"
          decoding="async"
          className={`md:hidden absolute inset-0 w-full h-full object-cover object-top transition-opacity duration-700 ${out ? "opacity-0" : "opacity-100"}`}
        />
        <img
          key={`b-${item.id}`}
          src={backdrop}
          alt=""
          width={1920}
          height={1080}
          decoding="async"
          className={`hidden md:block absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${out ? "opacity-0" : "opacity-100"}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/55 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/85 via-background/40 to-transparent" />

        <div className={`absolute bottom-0 left-0 right-0 max-w-3xl p-6 pb-8 transition-opacity duration-500 sm:p-8 md:p-12 md:pb-14 ${out ? "opacity-0" : "opacity-100"}`}>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/20 border border-primary/40 px-2.5 py-0.5 text-[10px] md:text-xs font-bold uppercase tracking-wider text-primary">
            Trending #{index + 1}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold leading-[1.05] text-foreground drop-shadow-2xl sm:text-4xl md:text-6xl">
            {item.title}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] md:text-sm text-foreground/80">
            {year && <span>{year}</span>}
            <span className="text-foreground/30">•</span>
            <span className="rounded border border-white/15 bg-black/25 px-2 py-0.5">HD</span>
            {item.vote_average > 0 && (
              <span className="ml-auto inline-flex items-center gap-1 font-bold text-accent">
                <Star className="w-3.5 h-3.5 fill-current" /> {item.vote_average.toFixed(1)}
              </span>
            )}
          </div>
          <p className="hidden md:block mt-3 text-sm text-foreground/75 line-clamp-2 max-w-xl">{item.overview}</p>

          <div className="mt-4 flex items-center gap-3">
            <Link
              to={`/watch/movie/${item.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-[0_8px_24px_hsl(var(--primary)/0.28)] transition hover:brightness-110 active:scale-[0.98]"
            >
              <Play className="w-4 h-4 fill-current" /> Watch Now
            </Link>
            <Link
              to={`/movie/${item.id}`}
              aria-label="Details"
              className="grid place-items-center h-10 w-10 rounded-full bg-foreground/10 backdrop-blur border border-foreground/15 text-foreground hover:bg-foreground/20"
            >
              <Info className="w-4 h-4" />
            </Link>
            <div className="ml-auto flex gap-1.5">
              {slides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIndex(i)}
                  aria-label={`Slide ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${i === index ? "w-5 bg-primary" : "w-1.5 bg-foreground/35"}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TmdbHero;
