import { NavLink, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Users, Smartphone } from "lucide-react";
import { getActiveProfile, PROFILES_EVENT } from "@/lib/profiles";
import { openProfilePicker } from "@/components/ProfileGate";
import {
  Home, Film, Tv, Clapperboard, Palette, Camera, Radio, Mic2,
  Download, Bookmark, Heart, Settings, Library, Search,
} from "lucide-react";

const browse = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/search", label: "Search", icon: Search },
  { to: "/movies", label: "Movies", icon: Film },
  { to: "/tv", label: "TV Shows", icon: Tv },
  { to: "/anime", label: "Anime", icon: Clapperboard },
  { to: "/animation", label: "Animation", icon: Palette },
  { to: "/documentary", label: "Documentary", icon: Camera },
  { to: "/live-tv", label: "Live TV", icon: Radio },
  { to: "/podcasts", label: "Podcasts", icon: Mic2 },
];

const yours = [
  { to: "/library", label: "Library", icon: Library },
  { to: "/my-list", label: "Watchlist", icon: Bookmark },
  { to: "/liked", label: "Liked", icon: Heart },
  { to: "/connect", label: "Connect Phone", icon: Smartphone },
  { to: "/settings", label: "Settings", icon: Settings },
];

const itemClass = ({ isActive }: { isActive: boolean }) =>
  `group flex min-h-14 items-center gap-4 rounded-md border px-4 py-3 text-[15px] font-bold transition-all duration-200 outline-none focus-visible:scale-[1.025] focus-visible:border-primary focus-visible:bg-primary focus-visible:text-primary-foreground focus-visible:ring-4 focus-visible:ring-primary/25 ${
    isActive
      ? "scale-[1.02] border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/30"
      : "border-border/70 bg-card/65 text-muted-foreground hover:scale-[1.02] hover:border-primary/70 hover:bg-primary/15 hover:text-foreground"
  }`;

const Group = ({ title, items }: { title: string; items: typeof browse }) => (
  <div className="mb-7">
    <p className="px-4 pb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-muted-foreground/70">
      {title}
    </p>
    <div className="flex flex-col gap-2">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} className={itemClass}>
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded bg-background/35 group-focus-visible:bg-primary-foreground/15"><Icon className="h-5 w-5" /></span>
          {label}
        </NavLink>
      ))}
    </div>
  </div>
);

const ProfileSwitch = () => {
  const [p, setP] = useState(getActiveProfile);
  useEffect(() => { const f = () => setP(getActiveProfile()); window.addEventListener(PROFILES_EVENT, f); return () => window.removeEventListener(PROFILES_EVENT, f); }, []);
  return (
    <button onClick={openProfilePicker}
      className="group mx-3 mt-3 flex min-h-14 items-center gap-3 rounded-md border border-border/70 bg-card/65 px-3 py-2 text-left outline-none transition hover:border-primary/70 focus-visible:scale-[1.025] focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/25">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-base font-black text-primary-foreground" style={{ background: p?.color || "hsl(var(--primary))" }}>
        {(p?.name || "?").slice(0, 1).toUpperCase()}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-foreground">{p?.name || "Choose profile"}{p?.kids ? " · Kids" : ""}</span>
        <span className="flex items-center gap-1 text-xs text-muted-foreground"><Users className="h-3 w-3" /> Switch profile</span>
      </span>
    </button>
  );
};

/** Fixed desktop sidebar shell — TV-style navigation. */
const SideNav = () => (
  <aside className="fixed bottom-0 left-0 top-0 z-40 hidden w-[280px] flex-col border-r border-primary/20 bg-gradient-to-b from-background to-surface-2 md:flex">
    <Link to="/home" className="flex items-center gap-2 px-4 h-14 border-b border-border/60">
      <img
        src="/logo-compact.png"
        alt="Cinider"
        className="h-8 w-8"
        style={{ filter: "drop-shadow(0 0 8px rgba(242,52,95,0.55))" }}
      />
      <span className="text-base font-extrabold text-gradient-bb tracking-tight">Cinider</span>
    </Link>
    <ProfileSwitch />
    <nav className="flex-1 overflow-y-auto px-3 py-4 scrollbar-hide">
      <Group title="Browse" items={browse} />
      <Group title="Your Stuff" items={yours} />
    </nav>
  </aside>
);

export default SideNav;
