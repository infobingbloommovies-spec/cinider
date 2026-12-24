import { Link, useLocation, useNavigate } from "react-router-dom";
import { Search, X, Menu, Home, Film, Tv, Clapperboard, Radio, Palette, Camera, User, Mic2, Bookmark, Heart, Settings, Shield, Smartphone, ArrowLeft } from "lucide-react";
import { useState, useEffect } from "react";
import ThemeToggle from "./ThemeToggle";
import { SIDEBAR_CHANGE_EVENT } from "./SideNav";
import { useSafeBack } from "@/hooks/useSafeBack";
import { publicAsset } from "@/lib/publicAsset";

const primaryNav = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/movies", label: "Movies", icon: Film },
  { to: "/tv", label: "TV Shows", icon: Tv },
  { to: "/anime", label: "Anime", icon: Clapperboard },
  { to: "/animation", label: "Animation", icon: Palette },
  { to: "/documentary", label: "Documentary", icon: Camera },
  { to: "/live-tv", label: "Live TV", icon: Radio },
  { to: "/podcasts", label: "Podcasts", icon: Mic2 },
];

const drawerExtras = [
  { to: "/my-list", label: "Watchlist", icon: Bookmark },
  { to: "/liked", label: "Liked", icon: Heart },
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/privacy", label: "Privacy", icon: Shield },
  { to: "/follow-us", label: "Follow Us", icon: Heart },
];

const TopBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const goBack = useSafeBack("/home");
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try { return localStorage.getItem("cinider:tv:sidebar-collapsed") === "true"; } catch { return false; }
  });

  useEffect(() => {
    const onSidebarChange = (event: Event) => setSidebarCollapsed((event as CustomEvent<boolean>).detail);
    window.addEventListener(SIDEBAR_CHANGE_EVENT, onSidebarChange);
    return () => window.removeEventListener(SIDEBAR_CHANGE_EVENT, onSidebarChange);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  const handleSearch = () => {
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setSearchOpen(false);
      setQuery("");
    }
  };

  const isHome = location.pathname === "/home" || location.pathname === "/";
  const showBack = !isHome;
  const sidebarOffsetClass = location.pathname.startsWith("/search")
    ? "md:left-0"
    : sidebarCollapsed ? "md:left-[88px]" : "md:left-[280px]";
  const bgClass = scrolled || !isHome
    ? "bg-black/30 backdrop-blur-md border-b border-white/10"
    : "bg-gradient-to-b from-black/55 to-transparent";

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-40 transition-[left,color,background-color] duration-200 ${sidebarOffsetClass} ${bgClass}`}>
        <div className="flex items-center gap-2 md:gap-3 px-2 md:px-6 h-12 md:h-14 max-w-[1600px] mx-auto">
          {showBack && (
            <button
              type="button"
              onClick={goBack}
              aria-label="Go back"
              title="Go back"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-foreground/80 outline-none transition hover:bg-secondary hover:text-foreground focus-visible:bg-secondary focus-visible:ring-4 focus-visible:ring-primary/40"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}
          {/* Hamburger on the LEFT (mobile) */}
          <button
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="md:hidden grid place-items-center h-8 w-8 rounded-md text-foreground/80 hover:text-primary flex-shrink-0"
          >
            <Menu className="h-[18px] w-[18px]" />
          </button>

          {/* Logo */}
          <Link to="/home" className="flex md:hidden items-center gap-2 flex-shrink-0">
            <img
              src={publicAsset("logo-compact.png")}
              alt="Cinider"
              className="h-8 w-8 object-contain"
              style={{ filter: "drop-shadow(0 0 8px hsl(var(--primary) / 0.45))" }}
            />
            <span className="flex flex-col leading-none">
              <span className="text-[17px] font-extrabold tracking-tight text-foreground">
                Cin<span className="text-primary">ider</span>
              </span>
              <span className="text-[9px] text-muted-foreground mt-0.5">box of movies &amp; shows</span>
            </span>
          </Link>

          {/* Desktop search input */}
          <form
            onSubmit={(e) => { e.preventDefault(); handleSearch(); }}
            className="hidden md:flex md:flex-1 md:max-w-[500px]"
          >
            <div className="flex w-full items-center rounded-full bg-secondary/70 px-3 py-1.5 ring-1 ring-transparent focus-within:ring-primary">
              <Search className="mr-2 h-3.5 w-3.5 text-foreground/60" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search…"
                className="w-full bg-transparent text-xs md:text-sm outline-none placeholder:text-foreground/50"
              />
            </div>
          </form>

          {/* Spacer for mobile to push right cluster */}
          <div className="flex-1 md:hidden" />

          {/* Right cluster — mobile: install, search, profile, settings (rightmost) */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <Link
              to="/connect"
              className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-card/55 px-3 py-1.5 text-[12px] font-bold text-foreground backdrop-blur-md hover:border-primary hover:bg-primary/15"
              aria-label="Connect to remote"
            >
              <Smartphone className="h-3.5 w-3.5" /> Connect Remote
            </Link>
            <Link
              to="/search"
              aria-label="Search"
              className="md:hidden grid place-items-center h-8 w-8 rounded-full bg-secondary/70 text-foreground/80 hover:text-primary"
            >
              <Search className="h-4 w-4" />
            </Link>
            <Link
              to="/profile"
              aria-label="Profile"
              className="grid place-items-center h-8 w-8 rounded-full bg-secondary/70 text-foreground/80 hover:text-primary"
            >
              <User className="h-4 w-4" />
            </Link>
            <div className="hidden md:block"><ThemeToggle /></div>
            <Link
              to="/settings"
              aria-label="Settings"
              className="md:hidden grid place-items-center h-8 w-8 rounded-full bg-secondary/70 text-foreground/80 hover:text-primary"
            >
              <Settings className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>


      {/* Mobile Drawer */}
      {drawerOpen && (
        <>
          <div
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="fixed top-0 left-0 bottom-0 z-[70] w-[82%] max-w-[300px] bg-card shadow-2xl flex flex-col animate-slide-in-right" style={{ animation: "slide-in-right 0.3s ease-out reverse" }}>
            <div className="flex items-center justify-between px-4 h-14 border-b border-border">
              <Link to="/home" onClick={() => setDrawerOpen(false)} className="flex items-center gap-2">
                <img src={publicAsset("logo-compact.png")} alt="" className="w-8 h-8" style={{ filter: "drop-shadow(0 0 6px hsl(var(--primary) / 0.5))" }} />
                <span className="text-base font-extrabold text-gradient-bb">Cinider</span>
              </Link>
              <button
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="flex items-center justify-center min-w-[40px] min-h-[40px] rounded-lg hover:bg-secondary"
              >
                <X className="w-5 h-5 text-foreground" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-2.5 flex flex-col gap-0.5">
              {primaryNav.map(({ to, label, icon: Icon }) => {
                const active = location.pathname === to;
                return (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium min-h-[44px] ${
                      active ? "bg-primary/15 text-primary" : "text-foreground/80 hover:bg-secondary"
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px]" />
                    {label}
                  </Link>
                );
              })}
              <div className="h-px bg-border my-2" />
              {drawerExtras.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium text-foreground/80 hover:bg-secondary min-h-[44px]"
                >
                  <Icon className="w-[18px] h-[18px]" /> {label}
                </Link>
              ))}
              <div className="h-px bg-border my-2" />
              <div className="flex items-center justify-between px-3 py-2 rounded-lg">
                <span className="text-sm font-medium text-foreground/80">Theme</span>
                <ThemeToggle />
              </div>
            </nav>
          </aside>
        </>
      )}
    </>
  );
};

export default TopBar;
