import { ArrowLeft, Bell, Moon, Globe, Shield, Wifi, Play, Eye, Clock, Volume2, Subtitles, Smartphone, Info, Trash2, Tv, Maximize, Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";
import { useSettings, AppSettings } from "@/hooks/useSettings";
import UpdateServers from "@/components/UpdateServers";
import { useEffect, useState } from "react";
import { openProfilePicker } from "@/components/ProfileGate";
import { getActiveProfile, loadProfiles, saveProfiles, PROFILES_EVENT, type Profile } from "@/lib/profiles";
import { useQueryClient } from "@tanstack/react-query";
import { Users } from "lucide-react";

const useTvPref = <T,>(key: string, initial: T) => {
  const [v, setV] = useState<T>(() => { try { const s = localStorage.getItem(`cinider:tv:${key}`); return s ? JSON.parse(s) : initial; } catch { return initial; } });
  const set = (n: T) => { setV(n); try { localStorage.setItem(`cinider:tv:${key}`, JSON.stringify(n)); } catch { /* ignore */ } window.dispatchEvent(new CustomEvent("cinider:tv:changed")); toast.success("Saved"); };
  return [v, set] as const;
};

interface SettingToggleProps {
  icon: React.ElementType;
  label: string;
  description: string;
  value: boolean;
  onChange: (v: boolean) => void;
}

const SettingToggle = ({ icon: Icon, label, description, value, onChange }: SettingToggleProps) => (
  <div className="flex items-center gap-4 p-4 lg:p-6 rounded-2xl bg-card border border-border/30 focus-within:ring-4 focus-within:ring-primary">
    <Icon className="w-6 h-6 lg:w-8 lg:h-8 text-primary flex-shrink-0" />
    <div className="flex-1 min-w-0">
      <p className="text-base lg:text-xl font-semibold text-foreground">{label}</p>
      <p className="text-sm lg:text-base text-muted-foreground">{description}</p>
    </div>
    <button
      onClick={() => onChange(!value)}
      className={`w-16 h-8 lg:w-20 lg:h-10 rounded-full transition-colors relative flex-shrink-0 outline-none focus-visible:ring-4 focus-visible:ring-primary ${value ? "gradient-bb" : "bg-secondary border border-border"}`}
    >
      <span className={`absolute top-1 w-6 h-6 lg:w-8 lg:h-8 rounded-full transition-all ${value ? "left-9 lg:left-11 bg-primary-foreground" : "left-1 bg-muted-foreground"}`} />
    </button>
  </div>
);

interface SettingSelectProps {
  icon: React.ElementType;
  label: string;
  description: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}

const SettingSelect = ({ icon: Icon, label, description, value, options, onChange }: SettingSelectProps) => (
  <div className="p-4 lg:p-6 rounded-2xl bg-card border border-border/30">
    <div className="flex items-center gap-4 mb-3">
      <Icon className="w-6 h-6 lg:w-8 lg:h-8 text-primary flex-shrink-0" />
      <div className="flex-1">
        <p className="text-base lg:text-xl font-semibold text-foreground">{label}</p>
        <p className="text-sm lg:text-base text-muted-foreground">{description}</p>
      </div>
    </div>
    <div className="flex gap-2 lg:gap-3 flex-wrap ml-10 lg:ml-12">
      {options.map((opt) => (
        <button
          key={opt}
          onClick={() => onChange(opt)}
          className={`px-4 py-2 lg:px-6 lg:py-3 rounded-full text-sm lg:text-lg font-semibold transition-all outline-none focus-visible:ring-4 focus-visible:ring-primary ${
            value === opt ? "gradient-bb text-primary-foreground" : "bg-secondary text-muted-foreground border border-border hover:bg-secondary/80"
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  </div>
);

const FamilyPinSetting = () => {
  const [profiles, setProfiles] = useState<Profile[]>(loadProfiles);
  const [editing, setEditing] = useState(false);
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const family = profiles.find((profile) => profile.id === "main" || profile.name.trim().toLowerCase() === "family");

  useEffect(() => {
    const refresh = () => setProfiles(loadProfiles());
    window.addEventListener(PROFILES_EVENT, refresh);
    return () => window.removeEventListener(PROFILES_EVENT, refresh);
  }, []);

  const savePin = (event: React.FormEvent) => {
    event.preventDefault();
    if (!family || pin.length !== 4 || pin !== confirmPin) return;
    const updated = profiles.map((profile) => profile.id === family.id ? { ...profile, pin } : profile);
    try {
      saveProfiles(updated);
      setProfiles(updated);
      setPin("");
      setConfirmPin("");
      setEditing(false);
      toast.success("Family PIN saved");
    } catch {
      toast.error("Could not save the Family PIN. Check device storage and try again.");
    }
  };

  const removePin = () => {
    if (!family) return;
    const updated = profiles.map((profile) => {
      if (profile.id !== family.id) return profile;
      const { pin: _pin, ...withoutPin } = profile;
      return withoutPin;
    });
    try {
      saveProfiles(updated);
      setProfiles(updated);
      toast.success("Family PIN removed");
    } catch {
      toast.error("Could not remove the Family PIN. Check device storage and try again.");
    }
  };

  return (
    <section className="rounded-2xl border border-border/30 bg-card p-4 lg:p-6">
      <div className="flex items-center gap-4">
        <Lock className="h-6 w-6 shrink-0 text-primary lg:h-8 lg:w-8" />
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-foreground lg:text-xl">Family profile PIN</h2>
          <p className="text-sm text-muted-foreground lg:text-base">
            Optional. {family?.pin ? "A 4-digit PIN is set." : "Set a 4-digit PIN to protect the Family profile."}
          </p>
        </div>
        {family && !editing && (
          <button
            type="button"
            onClick={() => { setEditing(true); setPin(""); setConfirmPin(""); }}
            className="shrink-0 rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground outline-none hover:bg-secondary focus-visible:ring-4 focus-visible:ring-primary"
          >
            {family.pin ? "Change PIN" : "Set PIN"}
          </button>
        )}
      </div>
      {editing && (
        <form onSubmit={savePin} className="mt-5 grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium text-muted-foreground">
            New 4-digit PIN
            <input
              autoFocus
              inputMode="numeric"
              type="password"
              autoComplete="new-password"
              maxLength={4}
              value={pin}
              onChange={(event) => setPin(event.target.value.replace(/\D/g, ""))}
              className="h-12 rounded-xl border border-border bg-background px-4 text-lg tracking-[0.4em] text-foreground outline-none focus-visible:ring-4 focus-visible:ring-primary"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-muted-foreground">
            Confirm PIN
            <input
              inputMode="numeric"
              type="password"
              autoComplete="new-password"
              maxLength={4}
              value={confirmPin}
              onChange={(event) => setConfirmPin(event.target.value.replace(/\D/g, ""))}
              className="h-12 rounded-xl border border-border bg-background px-4 text-lg tracking-[0.4em] text-foreground outline-none focus-visible:ring-4 focus-visible:ring-primary"
            />
          </label>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <button type="submit" disabled={pin.length !== 4 || pin !== confirmPin} className="rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground outline-none focus-visible:ring-4 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-40">
              Save PIN
            </button>
            <button type="button" onClick={() => { setEditing(false); setPin(""); setConfirmPin(""); }} className="rounded-full border border-border px-6 py-3 font-semibold text-foreground outline-none focus-visible:ring-4 focus-visible:ring-primary">
              Cancel
            </button>
            {family?.pin && <button type="button" onClick={removePin} className="rounded-full border border-destructive/50 px-6 py-3 font-semibold text-destructive outline-none focus-visible:ring-4 focus-visible:ring-destructive">Remove PIN</button>}
            {pin.length === 4 && confirmPin.length === 4 && pin !== confirmPin && <span role="alert" className="text-sm text-destructive">PINs do not match.</span>}
          </div>
        </form>
      )}
    </section>
  );
};

const SettingsPage = () => {
  const { settings, update } = useSettings();
  const qc = useQueryClient();

  const set = <K extends keyof AppSettings>(key: K, label: string) => (val: AppSettings[K]) => {
    update(key, val);
    toast.success(`${label} ${typeof val === "boolean" ? (val ? "enabled" : "disabled") : `set to ${val}`}`);
  };

  const [overscan, setOverscan] = useTvPref("overscan", false);
  const [remoteMode, setRemoteMode] = useTvPref("remote", true);
  const [screensaver, setScreensaver] = useTvPref("screensaver", "10 min");
  const active = getActiveProfile();

  const clearCache = () => {
    if ('caches' in window) { caches.keys().then(names => names.forEach(n => caches.delete(n))); }
    localStorage.removeItem("continue_watching");
    localStorage.removeItem("cinider-query-cache");
    toast.success("Cache cleared");
  };

  const rowBtn = "w-full flex items-center gap-4 p-4 lg:p-6 rounded-2xl bg-card border border-border/30 text-left outline-none focus-visible:ring-4 focus-visible:ring-primary";

  return (
    <AppLayout>
      <SEO title="Settings – Cinider" description="Manage your Cinider preferences — playback, profiles and TV settings." />
      <div className="max-w-5xl mx-auto px-5 py-6 lg:px-10 lg:py-10">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/profile" className="p-2 rounded-lg hover:bg-secondary"><ArrowLeft className="w-5 h-5 text-foreground" /></Link>
          <h1 className="text-3xl lg:text-5xl font-bold text-foreground">Settings</h1>
        </div>

        <div className="space-y-3">
          <p className="text-sm lg:text-lg font-bold text-muted-foreground uppercase tracking-widest px-1 pt-1 mb-2">Profiles</p>
          <button onClick={openProfilePicker} className={rowBtn}>
            <Users className="w-6 h-6 lg:w-8 lg:h-8 text-primary" />
            <span><span className="block text-base lg:text-xl font-semibold">Switch or manage profiles</span><span className="block text-sm lg:text-base text-muted-foreground">Watching as {active?.name || "—"}{active?.kids ? " (Kids)" : ""}</span></span>
          </button>
          <FamilyPinSetting />
          <SettingToggle icon={Shield} label="Kids Mode on this device" description="Only show family & animation titles for every profile" value={settings.parentalControl} onChange={(v) => { set("parentalControl", "Kids mode")(v); qc.invalidateQueries(); }} />

          <p className="text-sm lg:text-lg font-bold text-muted-foreground uppercase tracking-widest px-1 pt-6 mb-2">TV</p>
          <SettingToggle icon={Tv} label="Remote Control Mode" description="Arrow keys move around, OK selects, Back goes back" value={remoteMode} onChange={setRemoteMode} />
          <SettingToggle icon={Maximize} label="Fit to TV Screen" description="Adds a safe margin so edges are not cut off" value={overscan} onChange={setOverscan} />
          <SettingSelect icon={Moon} label="Screensaver" description="Dim the screen when idle" value={screensaver} options={["Off", "5 min", "10 min", "30 min"]} onChange={setScreensaver} />

          <p className="text-sm lg:text-lg font-bold text-muted-foreground uppercase tracking-widest px-1 pt-6 mb-2">Playback</p>
          <SettingToggle icon={Play} label="Autoplay Next Episode" description="Count down and play the next episode" value={settings.autoplay} onChange={set("autoplay", "Autoplay")} />

          <p className="text-sm lg:text-lg font-bold text-muted-foreground uppercase tracking-widest px-1 pt-6 mb-2">Update Servers</p>
          <UpdateServers />

          <p className="text-sm lg:text-lg font-bold text-muted-foreground uppercase tracking-widest px-1 pt-6 mb-2">Storage</p>
          <button onClick={clearCache} className="w-full flex items-center gap-4 p-4 lg:p-6 rounded-2xl bg-card hover:bg-destructive/10 outline-none focus-visible:ring-4 focus-visible:ring-primary transition-colors border border-border/30">
            <Trash2 className="w-4 h-4 text-destructive" />
            <div className="text-left">
              <p className="text-xs font-medium text-foreground">Clear Cache</p>
              <p className="text-[10px] text-muted-foreground">Free up storage</p>
            </div>
          </button>

          <div className="flex items-center gap-3 p-3 rounded-xl bg-card mt-4 border border-border/30">
            <Info className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="text-xs font-medium text-foreground">Cinider v1.0</p>
              <p className="text-[10px] text-muted-foreground">Box of Movies and TV Shows 🌸</p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default SettingsPage;
