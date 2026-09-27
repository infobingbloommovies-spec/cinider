import { NavLink, Link } from "react-router-dom";
import {
  Home, Film, Tv, Clapperboard, Palette, Camera, Radio, Mic2,
  Download, Bookmark, Heart, Settings, Library, Search,
} from "lucide-react";

const browse = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/movies", label: "Movies", icon: Film },
  { to: "/tv", label: "TV Shows", icon: Tv },
  { to: "/anime", label: "Anime", icon: Clapperboard },
  { to: "/animation", label: "Animation", icon: Palette },
  { to: "/documentary", label: "Documentary", icon: Camera },
  { to: "/live-tv", label: "Live TV", icon: Radio },
  { to: "/podcasts", label: "Podcasts", icon: Mic2 },
  { to: "/search", label: "Search", icon: Search },
];

const yours = [
  { to: "/library", label: "Library", icon: Library },
  { to: "/my-list", label: "Watchlist", icon: Bookmark },
  { to: "/liked", label: "Liked", icon: Heart },
  { to: "/my-downloads", label: "Downloads", icon: Download },
  { to: "/settings", label: "Settings", icon: Settings },
];

const itemClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-4 rounded-xl px-4 py-3 text-[15px] font-bold transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:scale-[1.03] ${
    isActive
      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30 scale-[1.02]"
      : "text-muted-foreground hover:bg-primary/15 hover:text-foreground hover:scale-[1.02]"
  }`;

const Group = ({ title, items }: { title: string; items: typeof browse }) => (
  <div className="mb-6">
    <p className="px-4 pb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-muted-foreground/70">
      {title}
    </p>
    <div className="flex flex-col gap-1.5">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} className={itemClass}>
          <Icon className="h-5 w-5 shrink-0" />
          {label}
        </NavLink>
      ))}
    </div>
  </div>
);

/** Fixed desktop sidebar shell — TV-style navigation. */
const SideNav = () => (
  <aside className="hidden md:flex fixed left-0 top-0 bottom-0 z-40 w-[220px] flex-col border-r border-primary/20 bg-gradient-to-b from-background to-surface-2">
    <Link to="/home" className="flex items-center gap-2 px-4 h-14 border-b border-border/60">
      <img
        src="/logo-compact.png"
        alt="Cinider"
        className="h-8 w-8"
        style={{ filter: "drop-shadow(0 0 8px rgba(242,52,95,0.55))" }}
      />
      <span className="text-base font-extrabold text-gradient-bb tracking-tight">Cinider</span>
    </Link>
    <nav className="flex-1 overflow-y-auto scrollbar-hide px-2 py-3">
      <Group title="Browse" items={browse} />
      <Group title="Your Stuff" items={yours} />
    </nav>
  </aside>
);

export default SideNav;
