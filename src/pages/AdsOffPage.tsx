import AppLayout from "@/components/AppLayout";
import { ShieldOff } from "lucide-react";

const Section = ({ title, steps }: { title: string; steps: string[] }) => (
  <section className="rounded-xl border border-border/60 bg-card/60 p-5">
    <h2 className="text-lg font-bold text-foreground mb-3">{title}</h2>
    <ol className="list-decimal pl-5 space-y-2 text-sm text-muted-foreground">
      {steps.map((s) => <li key={s}>{s}</li>)}
    </ol>
  </section>
);

const AdsOffPage = () => (
  <AppLayout>
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-5">
      <div className="flex items-center gap-3">
        <div className="grid place-items-center h-12 w-12 rounded-full bg-primary text-primary-foreground"><ShieldOff className="h-6 w-6" /></div>
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">Turn Off Ads &amp; Redirects on Your TV</h1>
          <p className="text-sm text-muted-foreground">A cleaner way to watch Cinider</p>
        </div>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">
        If you see ads or redirects while using Cinider on your TV browser, use <b className="text-foreground">AdGuard DNS</b> to block them at the network level. Primary DNS <b className="text-foreground">94.140.14.14</b>, secondary <b className="text-foreground">94.140.15.15</b>.
      </p>
      <Section title="Android TV / Google TV" steps={["Open Settings → Network & Internet and select your Wi-Fi network.", "Choose to configure the network and switch DNS to manual.", "Enter 94.140.14.14 (secondary 94.140.15.15), save and reconnect.", "Restart your TV and open Cinider."]} />
      <Section title="Samsung Smart TV" steps={["Go to Settings → General → Network → Network Status.", "Choose IP Settings → DNS Setting and set it to manual.", "Enter 94.140.14.14 and save.", "Reconnect and launch Cinider."]} />
      <Section title="LG Smart TV" steps={["Go to Settings → Network → Wi-Fi Connection and select your network.", "Open Advanced Settings / Edit and disable automatic DNS.", "Enter 94.140.14.14 and save.", "Restart your TV and open Cinider."]} />
      <Section title="Amazon Fire TV" steps={["Fire TV models vary in network options.", "If you can't change DNS manually, set AdGuard DNS on your Wi-Fi router instead.", "Your Fire TV will use it automatically on that network."]} />
      <Section title="Recommended: set it up on your router" steps={["Open your router's admin page (often 192.168.0.1 or 192.168.1.1).", "Find the DNS settings (usually under Internet or WAN).", "Enter 94.140.14.14 and 94.140.15.15, then save.", "Every device on your Wi-Fi, including your TV, is now protected."]} />
    </div>
  </AppLayout>
);

export default AdsOffPage;
