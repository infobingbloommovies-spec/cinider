import { Smartphone } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";
import { getTvCode } from "@/lib/remoteLink";

const ConnectPhonePage = () => {
  const code = getTvCode();
  const link = `${window.location.origin}/remote?code=${code}`;
  return (
    <AppLayout>
      <SEO title="Connect your phone – Cinider" description="Scan to control Cinider on your TV with your phone." />
      <div className="mx-auto grid max-w-5xl items-center gap-10 px-6 py-10 md:grid-cols-2">
        <div className="space-y-5">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-foreground"><Smartphone className="h-7 w-7" /></span>
          <h1 className="text-4xl font-extrabold text-foreground md:text-5xl">Scan to connect your phone</h1>
          <p className="text-lg text-muted-foreground">Use your phone as a remote: move around, search, play shows and add to your Watchlist on this screen.</p>
          <ol className="space-y-2 text-base text-foreground">
            <li>1. Open your phone camera and scan the code.</li>
            <li>2. The remote opens in your phone browser.</li>
            <li>3. Everything you do shows up here.</li>
          </ol>
          <p className="text-sm text-muted-foreground">Or open <span className="font-bold text-foreground">{window.location.host}/remote</span> and enter code</p>
          <p className="text-5xl font-black tracking-[0.3em] text-primary">{code}</p>
        </div>
        <div className="mx-auto rounded-3xl bg-card p-6 ring-1 ring-border">
          <img alt="QR code to connect your phone" className="h-72 w-72 rounded-xl bg-foreground p-3"
            src={`https://api.qrserver.com/v1/create-qr-code/?size=480x480&margin=0&data=${encodeURIComponent(link)}`} />
        </div>
      </div>
    </AppLayout>
  );
};
export default ConnectPhonePage;
