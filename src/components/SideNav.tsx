import { NavLink, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Users, Smartphone } from "lucide-react";
import { getActiveProfile, PROFILES_EVENT } from "@/lib/profiles";
import { openProfilePicker } from "@/components/ProfileGate";
import { publicAsset } from "@/lib/publicAsset";
import {
  Home, Film, Tv, Clapperboard, Palette, Camera, Radio, Mic2,
  Download, Bookmark, Heart, Settings, Library, Search, PanelLeftClose, PanelLeftOpen,
} from "lucide-react";

export const SIDEBAR_CHANGE_EVENT = "cinider:sidebar:changed";
const SIDEBAR_STORAGE_KEY = "cinider:tv:sidebar-collapsed";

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

const itemClass = ({ isActive, collapsed }: { isActive: boolean; collapsed: boolean }) =>
  `group flex min-h-12 items-center gap-3 rounded-xl border border-transparent ${collapsed ? "justify-center px-1" : "px-3"} py-2.5 text-sm font-semibold transition-colors duration-150 outline-none focus-visible:border-primary/40 focus-visible:bg-primary/15 focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-primary/50 ${
    isActive
      ? "bg-primary/15 text-primary"
      : "text-muted-foreground hover:bg-white/[0.045] hover:text-foreground"
  }`;

const Group = ({ title, items, collapsed }: { title: string; items: typeof browse; collapsed: boolean }) => (
  <div className="mb-7">
    {!collapsed && <p className="px-4 pb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-muted-foreground/70">{title}</p>}
    <div className="flex flex-col gap-2">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} title={collapsed ? label : undefined} aria-label={label} className={({ isActive }) => itemClass({ isActive, collapsed })}>
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-background/35 group-focus-visible:bg-primary-foreground/15"><Icon className="h-5 w-5" /></span>
          {!collapsed && <span className="truncate">{label}</span>}
        </NavLink>
      ))}
    </div>
  </div>
);

const ProfileSwitch = ({ collapsed }: { collapsed: boolean }) => {
  const [p, setP] = useState(getActiveProfile);
  useEffect(() => { const f = () => setP(getActiveProfile()); window.addEventListener(PROFILES_EVENT, f); return () => window.removeEventListener(PROFILES_EVENT, f); }, []);
  return (
    <button onClick={openProfilePicker} title={collapsed ? `Switch profile · ${p?.name || "Choose profile"}` : undefined}
      className={`group mt-3 flex min-h-14 items-center gap-3 rounded-xl border border-border/70 bg-card/65 py-2 text-left outline-none transition hover:border-primary/70 focus-visible:scale-[1.025] focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/25 ${collapsed ? "mx-auto justify-center px-2" : "mx-3 px-3"}`}>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-base font-black text-primary-foreground" style={{ background: p?.color || "hsl(var(--primary))" }}>
        {(p?.name || "?").slice(0, 1).toUpperCase()}
      </span>
      {!collapsed && <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-foreground">{p?.name || "Choose profile"}{p?.kids ? " · Kids" : ""}</span>
        <span className="flex items-center gap-1 text-xs text-muted-foreground"><Users className="h-3 w-3" /> Switch profile</span>
      </span>}
    </button>
  );
};

/** Fixed, collapsible TV navigation rail. */
const SideNav = () => {
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true"; } catch { return false; }
  });
  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    try { localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next)); } catch { /* ignore */ }
    window.dispatchEvent(new CustomEvent(SIDEBAR_CHANGE_EVENT, { detail: next }));
  };

  return (
  <aside className={`fixed bottom-0 left-0 top-0 z-40 hidden flex-col border-r border-white/[0.07] bg-[hsl(340_22%_5%/0.96)] shadow-[12px_0_48px_-36px_hsl(347_88%_58%/0.4)] backdrop-blur-2xl transition-[width] duration-200 md:flex ${collapsed ? "w-[88px]" : "w-[280px]"}`}>
  <div className={`flex h-16 items-center border-b border-white/[0.07] ${collapsed ? "justify-center px-2" : "justify-between px-5"}`}>
  <Link to="/home" aria-label="Cinider Home" className="flex items-center gap-3">
      <img
        src={publicAsset("logo-compact.png")}
        alt="Cinider"
      className="h-9 w-9"
      style={{ filter: "drop-shadow(0 0 10px hsl(var(--primary) / 0.35))" }}
      />
    {!collapsed && <span className="text-lg font-extrabold tracking-tight text-foreground">Cinider<span className="text-primary">.</span></span>}
  </Link>
  {!collapsed && (
    <button type="button" onClick={toggle} aria-label="Collapse navigation" title="Collapse navigation" className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground outline-none hover:bg-white/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary">
      <PanelLeftClose className="h-5 w-5" />
    </button>
  )}
  </div>
    <ProfileSwitch collapsed={collapsed} />
    <Link
      to="/connect"
      title={collapsed ? "Connect to Remote" : undefined}
      aria-label="Connect to Remote"
      className={`mx-auto mt-2 flex min-h-11 items-center gap-3 rounded-xl border border-primary/20 bg-primary/[0.07] py-2 text-sm font-semibold text-foreground outline-none transition-colors hover:border-primary/45 hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-primary/50 ${collapsed ? "w-12 justify-center px-1" : "mx-4 w-[calc(100%-2rem)] px-3"}`}
    >
      <Smartphone className="h-5 w-5 text-primary" />
      {!collapsed && "Connect to Remote"}
    </Link>
    {collapsed && (
      <button type="button" onClick={toggle} aria-label="Expand navigation" title="Expand navigation" className="mx-auto mt-3 grid h-10 w-10 place-items-center rounded-lg text-muted-foreground outline-none hover:bg-white/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary">
        <PanelLeftOpen className="h-5 w-5" />
      </button>
    )}
    <nav className={`flex-1 overflow-y-auto py-5 scrollbar-hide ${collapsed ? "px-2" : "px-3"}`}>
      <Group title="Discover" items={browse} collapsed={collapsed} />
      <Group title="Your Library" items={yours} collapsed={collapsed} />
    </nav>
  </aside>
  );
};

export default SideNav;
