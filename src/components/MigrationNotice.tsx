import { useEffect, useState } from "react";
import { X, ExternalLink, Download, AlertTriangle } from "lucide-react";

export const NEW_SITE = "https://bingbloom.site";
export const UPDATE_URL = "https://bingbloomdownload.lovable.app";

const BANNER_KEY = "bb:moved-banner-dismissed";
const MODAL_KEY = "bb:moved-modal-seen";
const VISITED_KEY = "bb:moved-visited-new-site";
const THANKS_KEY = "bb:moved-thanks-shown";

const markVisited = () => {
  try {
    localStorage.setItem(VISITED_KEY, "true");
  } catch {}
};

/** Slim, dismissible "we've moved" strip. */
export const MigrationBanner = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      setOpen(!localStorage.getItem(BANNER_KEY));
    } catch {
      setOpen(true);
    }
  }, []);

  if (!open) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(BANNER_KEY, "true");
    } catch {}
    setOpen(false);
  };

  return (
    <div className="w-full bg-[#1A1A1A] border-b border-[#E50914]/40">
      <div className="max-w-[1600px] mx-auto flex items-center gap-2 px-3 py-1.5">
        <span className="shrink-0 rounded-sm bg-[#E50914] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white">
          Important
        </span>
        <p className="flex-1 min-w-0 text-[10.5px] leading-snug text-white/80">
          <span className="font-semibold text-white">We've moved!</span> BingBloom is now at bingbloom.site — update your
          app for the best experience. Sorry for any inconvenience caused.{" "}
          <a
            href={NEW_SITE}
            onClick={markVisited}
            className="underline text-[#E50914] hover:text-[#E50914]/80"
          >
            Learn more
          </a>
        </p>
        <a
          href={NEW_SITE}
          onClick={markVisited}
          className="shrink-0 rounded-full bg-[#E50914] px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-[#E50914]/85"
        >
          Go to New Site
        </a>
        <button onClick={dismiss} aria-label="Dismiss notice" className="shrink-0 p-1 text-white/50 hover:text-white">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

/** Small centered modal, shown once per user. */
export const MigrationModal = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(MODAL_KEY)) setOpen(true);
    } catch {}
  }, []);

  const close = () => {
    try {
      localStorage.setItem(MODAL_KEY, "true");
    } catch {}
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/75 px-4">
      <div className="relative w-full max-w-[340px] rounded-xl border border-[#E50914]/30 bg-[#0A0A0A] p-4 shadow-2xl">
        <button
          onClick={close}
          aria-label="Dismiss update notice"
          className="absolute right-2 top-2 p-1 text-white/50 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#E50914]" />
          <h2 className="text-sm font-bold text-white">Important Update</h2>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-white/70">
          BingBloom has moved to a new domain: <span className="font-semibold text-white">bingbloom.site</span>. Please
          update your app or visit the new site. Sorry for any inconvenience caused.
        </p>
        <div className="mt-3 flex flex-col gap-2">
          <a
            href={NEW_SITE}
            onClick={markVisited}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-[#E50914] px-3 py-2 text-[11px] font-semibold text-white hover:bg-[#E50914]/85"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Visit bingbloom.site
          </a>
          <a
            href={UPDATE_URL}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-[11px] font-semibold text-white/85 hover:bg-white/5"
          >
            <Download className="w-3.5 h-3.5" /> Update app
          </a>
        </div>
      </div>
    </div>
  );
};

/** One-time thank-you shown after the user has opened the new site. */
export const MigrationThanks = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(VISITED_KEY) && !localStorage.getItem(THANKS_KEY)) {
        localStorage.setItem(THANKS_KEY, "true");
        setOpen(true);
      }
    } catch {}
  }, []);

  if (!open) return null;

  return (
    <div className="fixed bottom-20 left-1/2 z-[190] -translate-x-1/2 rounded-full border border-[#E50914]/30 bg-[#1A1A1A] px-3 py-1.5 shadow-lg md:bottom-6">
      <div className="flex items-center gap-2">
        <p className="text-[10.5px] text-white/85">Thank you for updating! You're now on the new BingBloom.</p>
        <button onClick={() => setOpen(false)} aria-label="Dismiss" className="p-0.5 text-white/50 hover:text-white">
          <X className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

/** Permanent one-line footer notice. */
export const MigrationFooterNotice = () => (
  <p className="px-4 py-2 text-center text-[10px] text-muted-foreground">
    BingBloom has moved to{" "}
    <a href={NEW_SITE} onClick={markVisited} className="underline text-[#E50914]">
      bingbloom.site
    </a>
    . Visit the new site for the latest updates.
  </p>
);