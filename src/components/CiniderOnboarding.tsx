import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import logo from "@/assets/cinider-flame.png";
import { usePopularMovies } from "@/hooks/useTmdb";
import { img } from "@/lib/tmdb";

const KEY = "cinider:onboarding:v1";
const EVENT = "cinider:onboarding:reset";

export const resetOnboarding = () => {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  window.dispatchEvent(new CustomEvent(EVENT));
};

const GENRES = ["Action", "Comedy", "Drama", "Horror", "Romance", "Sci-Fi", "Thriller", "Animation", "Fantasy", "Adventure", "Documentary", "Crime"];
const DEVICES = ["Android TV / Google TV", "Samsung TV", "LG TV", "Fire TV", "Apple TV", "Other devices"];

const btn = "h-14 rounded-full px-10 text-lg font-bold outline-none transition focus-visible:ring-4 focus-visible:ring-ring disabled:opacity-40";
const primary = `${btn} bg-primary text-primary-foreground`;
const ghost = `${btn} border border-border text-foreground`;

const CiniderOnboarding = () => {
  const [open, setOpen] = useState(() => { try { return localStorage.getItem(KEY) !== "done"; } catch { return false; } });
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [genres, setGenres] = useState<string[]>([]);
  const [movies, setMovies] = useState<number[]>([]);
  const [terms, setTerms] = useState(false);
  const [bandwidth, setBandwidth] = useState(false);
  const popular = usePopularMovies();
  const navigate = useNavigate();

  useEffect(() => {
    const re = () => { setStep(0); setOpen(true); };
    window.addEventListener(EVENT, re);
    return () => window.removeEventListener(EVENT, re);
  }, []);

  if (!open) return null;
  const next = () => setStep((s) => s + 1);
  const finish = () => {
    // Mark done BEFORE navigating so it can never reopen and loop.
    try {
      localStorage.setItem(KEY, "done");
      localStorage.setItem("cinider:profile", JSON.stringify({ name, genres, movies, bandwidthSharing: bandwidth }));
    } catch { /* ignore */ }
    setOpen(false);
    setStep(0);
    navigate("/home", { replace: true });
  };
  const toggle = <T,>(list: T[], v: T, set: (l: T[]) => void, max = 99) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : list.length < max ? [...list, v] : list);

  const screens: JSX.Element[] = [
    <Screen key="w" title="Welcome to Cinider TV" text="Movies, series and more — built for a simple viewing experience. No account required. Just personalize your experience and start watching.">
      <button autoFocus className={primary} onClick={next}>Get Started</button>
    </Screen>,
    <Screen key="n" title="What should we call you?" text="Choose a display name for your Cinider profile.">
      <input autoFocus value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && name.trim() && next()} placeholder="Enter your name" className="h-16 w-full max-w-md rounded-2xl border border-border bg-card px-6 text-xl outline-none focus-visible:ring-4 focus-visible:ring-primary" />
      <p className="text-sm text-muted-foreground">You don't need an account. Your name is only used to personalize your experience.</p>
      <button className={primary} disabled={!name.trim()} onClick={next}>Continue</button>
    </Screen>,
    <Screen key="g" title="What do you like watching?" text="Pick at least 3 genres so we can personalize Cinider for you.">
      <div className="grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
        {GENRES.map((g) => {
          const on = genres.includes(g);
          return <button key={g} onClick={() => toggle(genres, g, setGenres)} className={`h-16 rounded-2xl border text-lg font-semibold outline-none focus-visible:ring-4 focus-visible:ring-primary ${on ? "border-primary bg-primary/20 text-foreground" : "border-border bg-card text-foreground/80"}`}>{g}</button>;
        })}
      </div>
      <button className={primary} disabled={genres.length < 3} onClick={next}>Continue</button>
    </Screen>,
    <Screen key="m" title="Pick a few favorites" text="Choose 3 movies you enjoy. We'll use your choices to improve your recommendations.">
      <div className="grid max-h-[45vh] w-full max-w-4xl grid-cols-3 gap-3 overflow-y-auto p-1 sm:grid-cols-6">
        {(popular.data || []).slice(0, 18).map((m: any) => {
          const on = movies.includes(m.id);
          return (
            <button key={m.id} onClick={() => toggle(movies, m.id, setMovies, 3)} className={`relative aspect-[2/3] overflow-hidden rounded-xl bg-muted outline-none focus-visible:ring-4 focus-visible:ring-primary ${on ? "ring-4 ring-primary" : ""}`}>
              {m.poster_path && <img src={img(m.poster_path, "w200")} alt={m.title} className="h-full w-full object-cover" />}
              {on && <span className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="h-4 w-4" /></span>}
            </button>
          );
        })}
      </div>
      <button className={primary} disabled={movies.length < 3} onClick={next}>Continue</button>
    </Screen>,
    <Screen key="t" title="Before you continue" text="Please review and accept the Cinider Terms & Conditions and Privacy Policy.">
      <Checkbox checked={terms} onChange={setTerms}>I agree to the <Link to="/terms" className="text-primary underline">Terms & Conditions</Link> and <Link to="/privacy" className="text-primary underline">Privacy Policy</Link></Checkbox>
      <button className={primary} disabled={!terms} onClick={next}>Continue</button>
    </Screen>,
    <Screen key="x" title="A different kind of streaming experience" text="Cinider is designed without traditional advertising. That means no banner ads, no pop-up ads and no advertising redirects inside the Cinider experience. We want your viewing experience to stay focused on what you're watching.">
      <button autoFocus className={primary} onClick={next}>Continue</button>
    </Screen>,
    <Screen key="a" title="Keep your TV experience clean" text="Some TV browsers or external pages may still display unwanted ads or redirects. Cinider provides guides showing you how to configure AdGuard DNS on supported TVs and devices. You can always find these guides later in Cinider.">
      <div className="grid w-full max-w-2xl grid-cols-2 gap-3 sm:grid-cols-3">
        {DEVICES.map((d) => <Link key={d} to="/ads-off" onClick={next} className="grid h-16 place-items-center rounded-2xl border border-border bg-card px-3 text-center text-base font-semibold outline-none focus-visible:ring-4 focus-visible:ring-primary">{d}</Link>)}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <button className={ghost} onClick={next}>Skip for Now</button>
        <button className={primary} onClick={next}>Continue</button>
      </div>
    </Screen>,
    <Screen key="b" title="Help Keep Cinider Running" text="Cinider may use a portion of your unused internet bandwidth through bandwidth-sharing technology. When enabled, your device can securely share part of its available connection with our network while you're using Cinider. This helps support the service without relying on traditional advertising.">
      <div className="w-full max-w-xl rounded-2xl border border-border bg-card p-5 text-left">
        <p className="mb-2 text-lg font-bold">What does this mean?</p>
        <ul className="list-disc space-y-1 pl-5 text-base text-foreground/80">
          <li>Uses only a portion of your available bandwidth</li>
          <li>Works in the background</li>
          <li>You can disable it later in Settings</li>
          <li>It doesn't give others access to your personal files or account</li>
          <li>Your normal internet connection remains available</li>
        </ul>
      </div>
      <Checkbox checked={bandwidth} onChange={setBandwidth}>I understand and agree to bandwidth sharing</Checkbox>
      <button className={primary} disabled={!bandwidth} onClick={next}>Agree & Continue</button>
      <p className="text-sm text-muted-foreground">By continuing, you confirm that you have read and agree to the Bandwidth Sharing Terms.</p>
    </Screen>,
    <Screen key="d" title="You're all set! 🎬" text="Thanks for helping make Cinider possible. Your experience has been personalized and you're ready to start watching.">
      <button autoFocus className={primary} onClick={next}>Continue</button>
    </Screen>,
    <Screen key="f" title={`Welcome to Cinider, ${name.trim() || "friend"}.`} text="Your watchlist starts here. Enjoy the show.">
      <img src={logo} alt="Cinider" className="h-28 w-28 animate-pulse" />
      <button autoFocus className={primary} onClick={finish}>Start Watching</button>
    </Screen>,
  ];

  return (
    <div className="fixed inset-0 z-[90] overflow-y-auto bg-background">
      <div className="absolute inset-x-0 top-0 h-1 bg-muted">
        <div className="h-full bg-primary transition-all" style={{ width: `${((step + 1) / screens.length) * 100}%` }} />
      </div>
      <div className="flex min-h-full items-center justify-center px-6 py-12">{screens[Math.min(step, screens.length - 1)]}</div>
    </div>
  );
};

const Screen = ({ title, text, children }: { title: string; text: string; children: React.ReactNode }) => (
  <div className="flex w-full max-w-4xl animate-fade-in flex-col items-center gap-6 text-center">
    <h1 className="text-3xl font-bold sm:text-5xl">{title}</h1>
    <p className="max-w-2xl text-lg leading-8 text-foreground/75 sm:text-xl">{text}</p>
    {children}
  </div>
);

const Checkbox = ({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) => (
  <label className="flex cursor-pointer items-center gap-4 rounded-2xl border border-border bg-card px-5 py-4 text-left text-lg focus-within:ring-4 focus-within:ring-primary">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-6 w-6 accent-primary" />
    <span>{children}</span>
  </label>
);

export default CiniderOnboarding;
