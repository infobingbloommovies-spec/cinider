import { Link, useLocation } from "react-router-dom";

const chips = [
  { to: "/home", label: "Trending" },
  { to: "/movies", label: "Movies" },
  { to: "/tv", label: "TV" },
  { to: "/anime", label: "Anime" },
  { to: "/animation", label: "Animation" },
  { to: "/documentary", label: "Docs" },
  { to: "/live-tv", label: "Live" },
  { to: "/genre/comedy", label: "Comedy" },
  { to: "/genre/action", label: "Action" },
  { to: "/genre/horror", label: "Horror" },
  { to: "/my-downloads", label: "Downloads" },
];

/** Horizontal scrollable chip bar — matches the reference mockups (image 7/13). */
const CategoryChips = () => {
  const { pathname } = useLocation();
  return (
    <div className="sticky top-12 md:top-14 z-30 bg-background/90 backdrop-blur-md border-b border-border/40">
      <div className="flex gap-2 overflow-x-auto px-3 py-2.5 scrollbar-hide md:flex-wrap md:justify-start">
        {chips.map((c) => {
          const active = pathname === c.to;
          return (
            <Link
              key={c.to}
              to={c.to}
              className={`shrink-0 rounded-xl border px-4 py-1.5 text-[11px] font-bold uppercase tracking-wide whitespace-nowrap transition-all duration-300 hover:-translate-y-0.5 ${
                active
                  ? "border-primary bg-gradient-to-br from-primary to-destructive text-primary-foreground shadow-[0_8px_25px_rgba(250,106,30,0.4)]"
                  : "border-primary/30 bg-primary/10 text-foreground/80 hover:border-primary hover:bg-primary/20 hover:text-primary"
              }`}
            >
              {c.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryChips;
