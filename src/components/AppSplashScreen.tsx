import { useEffect, useState } from "react";
import splash1 from "@/assets/splash-1.jpg";
import splash2 from "@/assets/splash-2.jpg";
import splash3 from "@/assets/splash-3.jpg";

const IMAGES = [splash1, splash2, splash3];
const DURATION_MS = 6000;
const SLIDE_MS = Math.floor(DURATION_MS / IMAGES.length);

/** Onboarding-style splash: full poster, logo, headline, dots, gradient CTA. */
const AppSplashScreen = () => {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  const [index, setIndex] = useState(0);

  const dismiss = () => {
    setFadeOut(true);
    window.setTimeout(() => setVisible(false), 450);
  };

  useEffect(() => {
    const slide = window.setInterval(() => setIndex((i) => (i + 1) % IMAGES.length), SLIDE_MS);
    const finish = window.setTimeout(dismiss, DURATION_MS);
    return () => { window.clearInterval(slide); window.clearTimeout(finish); };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] overflow-hidden bg-background transition-opacity duration-500 ${fadeOut ? "opacity-0" : "opacity-100"}`}
    >
      {IMAGES.map((src, i) => (
        <img
          key={i}
          src={src}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover ${i === index ? "opacity-70 scale-105" : "opacity-0"}`}
          style={{ transition: "opacity 700ms ease, transform 4s ease-out" }}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/30 to-background" />

      <div className="absolute top-0 left-0 right-0 p-5 flex items-center gap-2" style={{ paddingTop: "calc(env(safe-area-inset-top) + 20px)" }}>
        <img src="/logo-compact.png" alt="Cinider" className="h-8 w-8 object-contain" />
        <span className="text-lg font-extrabold tracking-tight text-foreground">
          Cin<span className="text-primary">ider</span>
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-8 pb-10 text-center" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 40px)" }}>
        <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Start Watching Now</h1>
        <p className="mt-2 text-sm text-foreground/70 max-w-xs">
          Be the first to watch the latest movies &amp; series on Cinider — free.
        </p>
        <div className="mt-5 flex gap-2">
          {IMAGES.map((_, i) => (
            <span key={i} className={`h-2 w-2 rounded-full transition ${i === index ? "bg-primary" : "bg-foreground/30"}`} />
          ))}
        </div>
        <button
          onClick={dismiss}
          className="mt-6 w-full max-w-xs rounded-full bg-gradient-to-r from-primary to-accent py-3 text-sm font-bold text-primary-foreground shadow-[0_10px_30px_hsl(var(--primary)/0.45)] active:scale-[0.98]"
        >
          Get Started
        </button>
        <p className="mt-4 text-[10px] text-foreground/50">Privacy Policy · Terms and Conditions</p>
      </div>
    </div>
  );
};

export default AppSplashScreen;
