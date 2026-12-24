import { Link } from "react-router-dom";
import { Star, Play } from "lucide-react";
import { TmdbItem, img } from "@/lib/tmdb";
import { publicAsset } from "@/lib/publicAsset";

interface TmdbCardProps {
  item: TmdbItem;
  type?: "movie" | "tv";
  width?: number;
  fill?: boolean;
  rank?: number;
}

/** Rounded poster card with centered play button and meta line. */
const TmdbCard = ({ item, type, width, fill, rank }: TmdbCardProps) => {
  const mediaType = type || item.media_type || (item.first_air_date ? "tv" : "movie");
  const to = `/${mediaType}/${item.id}`;
  const year = (item.release_date || item.first_air_date || "").slice(0, 4);
  const poster = img(item.poster_path, "w300") || publicAsset("placeholder.svg");

  const sizingClass = fill ? "w-full" : "w-[108px] sm:w-[128px] md:w-[148px] lg:w-[160px]";
  const inlineStyle = !fill && width ? { width, minWidth: width } : undefined;

  return (
    <Link to={to} className={`group flex-shrink-0 snap-start ${sizingClass}`} style={inlineStyle}>
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-white/[0.06] bg-card shadow-lg transition duration-200 group-hover:-translate-y-1 group-hover:border-primary/30 group-hover:shadow-[0_18px_40px_hsl(var(--primary)/0.22)] group-focus-visible:ring-2 group-focus-visible:ring-primary">
        <img
          src={poster}
          alt={item.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.035]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <div className="absolute inset-0 flex items-center justify-center opacity-90 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
          <span className="grid place-items-center h-10 w-10 rounded-full bg-foreground/90 text-background shadow-xl">
            <Play className="w-4 h-4 fill-current ml-0.5" />
          </span>
        </div>
        {item.vote_average > 0 && (
          <div className="absolute top-2 left-2 flex items-center gap-0.5 rounded-full bg-black/70 px-1.5 py-0.5 text-[9px] font-bold text-accent backdrop-blur-sm">
            <Star className="w-2.5 h-2.5 fill-current" /> {item.vote_average.toFixed(1)}
          </div>
        )}
        {rank !== undefined && (
          <span className="absolute bottom-1 left-2 text-2xl font-black text-foreground drop-shadow">
            {String(rank).padStart(2, "0")}
          </span>
        )}
      </div>
      <div className="mt-1.5 px-0.5">
        <p className="text-[12px] font-semibold text-foreground line-clamp-1 group-hover:text-primary">{item.title}</p>
        <p className="text-[10px] text-muted-foreground">
          {year && <span>{year} • </span>}
          {mediaType === "tv" ? "Series" : "Movie"} • HD
        </p>
      </div>
    </Link>
  );
};

export default TmdbCard;
