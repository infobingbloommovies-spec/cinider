import { Link, useLocation } from "react-router-dom";

const chips = [
  { to: "/home", label: "All" },
  { to: "/tv", label: "TV" },
  { to: "/movies", label: "Movies" },
  { to: "/anime", label: "Anime" },
  { to: "/animation", label: "Animation" },
  { to: "/documentary", label: "Docs" },
  { to: "/live-tv", label: "Live" },
  { to: "/genre/action", label: "Action" },
  { to: "/genre/comedy", label: "Comedy" },
  { to: "/genre/horror", label: "Horror" },
];

/** Pill tab row — filled active pill, ghost inactive. */
const CategoryChips = () => {
  const { pathname } = useLocation();
  return (
    <div className="sticky top-12 md:top-14 z-30 bg-background/85 backdrop-blur-md">
      <div className="flex gap-2 overflow-x-auto px-3 md:px-6 py-2.5 scrollbar-hide md:flex-wrap">
        {chips.map((c) => {
          const active = pathname === c.to;
          return (
            <Link
              key={c.to}
              to={c.to}
              className={`shrink-0 rounded-full px-4 py-1.5 text-[12px] font-semibold whitespace-nowrap transition ${
                active
                  ? "bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-[0_6px_18px_hsl(var(--primary)/0.4)]"
                  : "bg-secondary text-foreground/70 hover:text-foreground"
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
