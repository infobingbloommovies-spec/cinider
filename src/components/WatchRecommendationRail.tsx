import { Check, Play } from "lucide-react";
import { Link } from "react-router-dom";

export interface WatchRecommendation {
  id: string | number;
  href: string;
  title: string;
  image?: string | null;
  meta?: string;
  active?: boolean;
}

interface Props {
  title: string;
  items: WatchRecommendation[];
  embedded?: boolean;
}

const WatchRecommendationRail = ({ title, items, embedded = false }: Props) => (
  <aside className={`${embedded ? "block" : "hidden lg:block"} min-w-0`} data-tv-zone="recommendations">
    <div className="sticky top-16 max-h-[calc(100vh-5rem)] overflow-y-auto pr-1 scrollbar-hide">
      <h2 className="mb-4 text-xs font-bold uppercase text-muted-foreground">{title}</h2>
      <div className="grid gap-3 xl:grid-cols-2">
        {items.map((item) => (
          <Link
            key={item.id}
            to={item.href}
            data-tv-focus="true"
            className={`group relative aspect-video min-w-0 overflow-hidden rounded-md border bg-card outline-none transition duration-200 hover:-translate-y-0.5 focus-visible:-translate-y-1 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-ring/50 focus-visible:shadow-[0_0_28px_hsl(var(--primary)/0.38)] ${
              item.active ? "border-primary ring-2 ring-primary/60" : "border-border"
            }`}
          >
            {item.image && (
              <img src={item.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 group-focus-visible:scale-105" />
            )}
            <span className="absolute inset-0 bg-gradient-to-t from-background via-background/10 to-transparent" />
            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-2.5">
              <span className="min-w-0">
                <span className={`block truncate text-xs font-bold leading-snug ${item.active ? "text-primary" : "text-foreground"}`}>
                {item.title}
                </span>
                {item.meta && <span className="mt-0.5 block truncate text-[10px] text-foreground/70">{item.meta}</span>}
              </span>
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {item.active ? <Check className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  </aside>
);

export default WatchRecommendationRail;