import { useEffect, useState } from "react";
import { X, AlertTriangle, ExternalLink, Download } from "lucide-react";
import { NEW_SITE, UPDATE_URL } from "./MigrationNotice";

const KEY = "bb:moved-home-banner:2026-08";

const NewMoviesBanner = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.localStorage.getItem(KEY)) return;
    setVisible(true);
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    window.localStorage.setItem(KEY, "1");
    setVisible(false);
  };

  return (
    <div className="mx-3 mt-3 rounded-xl border border-[#E50914]/35 bg-[#1A1A1A] px-3 py-2.5">
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#E50914]" />
        <div className="flex-1">
          <p className="text-xs leading-snug text-white/80">
            <span className="font-semibold text-white">Important: BingBloom has moved to bingbloom.site.</span>{" "}
            Update your app or visit the new site to keep watching — sorry for any inconvenience caused.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <a
              href={NEW_SITE}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E50914] px-2.5 py-1 text-[10px] font-semibold text-white"
            >
              <ExternalLink className="h-3 w-3" /> Go to New Site
            </a>
            <a
              href={UPDATE_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-1 text-[10px] font-semibold text-white/85"
            >
              <Download className="h-3 w-3" /> Update app
            </a>
          </div>
        </div>
        <button
          onClick={dismiss}
          aria-label="Dismiss notification"
          className="rounded-full p-1 text-white/50 transition hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default NewMoviesBanner;