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
  <aside className={`${embedded ? "block" : "hidden lg:block"} min-w-0`}>
    <div className="sticky top-16 max-h-[calc(100vh-5rem)] overflow-y-auto pr-1 scrollbar-hide">
      <h2 className="mb-4 text-xs font-bold uppercase text-muted-foreground">{title}</h2>
      <div className="space-y-3">
        {items.map((item) => (
          <Link
            key={item.id}
            to={item.href}
            className={`group flex min-h-20 gap-3 rounded-md border p-1.5 outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring hover:bg-secondary ${
              item.active ? "border-primary bg-primary/10" : "border-transparent"
            }`}
          >
            <div className="relative aspect-video w-32 shrink-0 overflow-hidden rounded bg-muted">
              {item.image && (
                <img src={item.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105" />
              )}
              <span className="absolute bottom-1 right-1 grid h-6 w-6 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {item.active ? <Check className="h-3 w-3" /> : <Play className="h-3 w-3 fill-current" />}
              </span>
            </div>
            <span className="min-w-0 self-center">
              <span className={`block line-clamp-2 text-sm font-semibold leading-snug ${item.active ? "text-primary" : "text-foreground group-hover:text-primary"}`}>
                {item.title}
              </span>
              {item.meta && <span className="mt-1 block text-xs text-muted-foreground">{item.meta}</span>}
            </span>
          </Link>
        ))}
      </div>
    </div>
  </aside>
);

export default WatchRecommendationRail;