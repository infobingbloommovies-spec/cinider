import { useEffect, useState } from "react";
import ciniderFlame from "@/assets/cinider-flame.png";

const DURATION_MS = 15000;
const FADE_MS = 700;

const AppSplashScreen = () => {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const beginFade = window.setTimeout(() => setFadeOut(true), DURATION_MS - FADE_MS);
    const finish = window.setTimeout(() => setVisible(false), DURATION_MS);
    return () => {
      window.clearTimeout(beginFade);
      window.clearTimeout(finish);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className={`cinider-splash fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-background transition-opacity duration-700 ${fadeOut ? "opacity-0" : "opacity-100"}`}>
      <div className="cinider-fire-haze absolute h-72 w-72 rounded-full" aria-hidden="true" />
      <div className="relative flex -translate-y-3 flex-col items-center px-6 text-center sm:-translate-y-5">
        <div className="relative h-36 w-36 sm:h-44 sm:w-44">
          <img src={ciniderFlame} alt="" className="cinider-fire-aura absolute inset-0 h-full w-full object-contain" aria-hidden="true" />
          <img src={ciniderFlame} alt="Cinider" className="cinider-fire-mark relative h-full w-full object-contain" />
          <span className="cinider-ember cinider-ember-one" aria-hidden="true" />
          <span className="cinider-ember cinider-ember-two" aria-hidden="true" />
          <span className="cinider-ember cinider-ember-three" aria-hidden="true" />
        </div>
        <h1 className="cinider-splash-name mt-5 text-4xl font-extrabold text-foreground sm:text-5xl">Cinider</h1>
        <p className="cinider-splash-tagline mt-2 text-sm font-medium text-foreground/80 sm:text-base">More than entertainment</p>
      </div>
    </div>
  );
};

export default AppSplashScreen;
