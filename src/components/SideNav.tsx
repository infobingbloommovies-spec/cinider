import { NavLink, Link } from "react-router-dom";
import {
  Home, Film, Tv, Clapperboard, Palette, Camera, Radio, Mic2,
  Download, Bookmark, Heart, Settings, Library, Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { openMellowTelConsent } from "@/lib/mellowtel";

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
  `flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-semibold transition-colors ${
    isActive
      ? "bg-primary/15 text-primary border-r-[3px] border-primary"
      : "text-muted-foreground hover:bg-primary/10 hover:text-primary"
  }`;

const Group = ({ title, items }: { title: string; items: typeof browse }) => (
  <div className="mb-4">
    <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground/70">
      {title}
    </p>
    <div className="flex flex-col gap-0.5">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} className={itemClass}>
          <Icon className="h-4 w-4 shrink-0" />
          {label}
        </NavLink>
      ))}
    </div>
  </div>
);

/** Fixed desktop sidebar shell — streaming-platform navigation. */
const SideNav = () => (
  <aside className="hidden md:flex fixed left-0 top-0 bottom-0 z-40 w-[220px] flex-col border-r border-primary/20 bg-gradient-to-b from-background to-surface-2">
    <div className="flex h-14 items-center gap-2 border-b border-border/60 px-4">
      <Link to="/home" className="flex min-w-0 flex-1 items-center gap-2">
        <img
          src="/logo-compact.png"
          alt="Cinider"
          className="h-8 w-8"
          style={{ filter: "drop-shadow(0 0 8px rgba(242,52,95,0.55))" }}
        />
        <span className="text-base font-extrabold text-gradient-bb tracking-tight">Cinider</span>
      </Link>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={openMellowTelConsent}
        aria-label="Support Cinider with MellowTel"
        title="Support Cinider"
        className="h-8 w-8 flex-none rounded-full p-1.5"
      >
        <img src="https://cdn.mellow.tel/assets/icon-light.png" alt="" className="h-5 w-5 object-contain" />
      </Button>
    </div>
    <nav className="flex-1 overflow-y-auto scrollbar-hide px-2 py-3">
      <Group title="Browse" items={browse} />
      <Group title="Your Stuff" items={yours} />
    </nav>
  </aside>
);

export default SideNav;
