import { useEffect, useState } from "react";
import { Check, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getMellowTelConsent,
  MELLOWTEL_CONSENT_EVENT,
  MELLOWTEL_INVITE_URL,
  MELLOWTEL_OPEN_EVENT,
  setMellowTelConsent,
} from "@/lib/mellowtel";

const benefits = [
  "Uses a small amount of your unused internet",
  "Won’t slow you down",
  "Doesn’t access your files or personal data",
  "You can turn it off anytime in Settings",
];

const MellowTelConsent = () => {
  const [open, setOpen] = useState(() => getMellowTelConsent() === null);

  useEffect(() => {
    const show = () => setOpen(true);
    const sync = () => setOpen(getMellowTelConsent() === null);
    window.addEventListener(MELLOWTEL_OPEN_EVENT, show);
    window.addEventListener(MELLOWTEL_CONSENT_EVENT, sync);
    return () => {
      window.removeEventListener(MELLOWTEL_OPEN_EVENT, show);
      window.removeEventListener(MELLOWTEL_CONSENT_EVENT, sync);
    };
  }, []);

  const accept = () => {
    setMellowTelConsent("accepted");
    setOpen(false);
    window.open(MELLOWTEL_INVITE_URL, "_blank", "noopener,noreferrer");
  };

  const decline = () => {
    setMellowTelConsent("declined");
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-background/90 p-4 backdrop-blur-md animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mellowtel-consent-title"
    >
      <div className="w-full max-w-[440px] rounded-lg border border-border bg-card p-6 shadow-2xl sm:p-7 animate-in zoom-in-95 slide-in-from-bottom-2 duration-300">
        <div className="mb-4 flex h-13 w-13 items-center justify-center rounded-full bg-primary/15 text-primary">
          <Zap className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 id="mellowtel-consent-title" className="mb-2 text-xl font-extrabold text-foreground">
          Help keep Cinider free
        </h2>
        <p className="mb-4 text-sm leading-6 text-muted-foreground">
          Cinider has no subscriptions. To help cover our server and streaming costs, we partner with a bandwidth-sharing network.
        </p>
        <ul className="mb-5 space-y-2.5">
          {benefits.map((benefit) => (
            <li key={benefit} className="flex items-start gap-2.5 text-sm leading-5 text-muted-foreground">
              <Check className="mt-0.5 h-4 w-4 flex-none text-primary" aria-hidden="true" />
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-2.5">
          <Button onClick={accept} size="lg" className="w-full font-bold shadow-lg shadow-primary/20">
            Sure, I’ll help
          </Button>
          <Button onClick={decline} variant="ghost" size="lg" className="w-full text-muted-foreground">
            Not now
          </Button>
        </div>
        <p className="mt-4 text-center text-xs leading-5 text-muted-foreground/70">
          You can change this anytime. It doesn’t affect your ability to watch.
        </p>
      </div>
    </div>
  );
};

export default MellowTelConsent;