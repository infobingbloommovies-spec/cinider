import { useEffect, useState } from "react";
import { App } from "@capacitor/app";

export const EXIT_CONFIRM_EVENT = "cinider:exit-confirm";

const ExitConfirmation = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const requestExit = () => setOpen(true);
    window.addEventListener(EXIT_CONFIRM_EVENT, requestExit);

    let removeBackHandler: (() => void) | undefined;
    void App.addListener("backButton", () => {
      if (window.history.state?.idx > 0) {
        window.history.back();
      } else {
        setOpen(true);
      }
    }).then((listener) => {
      removeBackHandler = () => void listener.remove();
    });

    return () => {
      window.removeEventListener(EXIT_CONFIRM_EVENT, requestExit);
      removeBackHandler?.();
    };
  }, []);

  if (!open) return null;

  const leave = async () => {
    try {
      await App.exitApp();
    } catch {
      setOpen(false);
      window.close();
    }
  };

  return (
    <div className="fixed inset-0 z-[98] grid place-items-center bg-black/70 p-6 backdrop-blur-md" role="dialog" aria-modal="true" aria-label="Exit Cinider">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-card p-6 text-center shadow-2xl">
        <h2 className="text-2xl font-bold text-foreground">Leave Cinider?</h2>
        <p className="mt-2 text-sm text-muted-foreground">Are you sure you want to exit the app?</p>
        <div className="mt-6 flex justify-center gap-3">
          <button autoFocus onClick={leave} className="min-w-28 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground outline-none focus-visible:ring-4 focus-visible:ring-primary/50">
            Yes, leave
          </button>
          <button onClick={() => setOpen(false)} className="min-w-28 rounded-full border border-border bg-secondary px-6 py-3 font-bold text-foreground outline-none focus-visible:ring-4 focus-visible:ring-primary">
            No, stay
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExitConfirmation;
