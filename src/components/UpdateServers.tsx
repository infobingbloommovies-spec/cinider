import { useState } from "react";
import { Server } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PLAYER_SOURCE_OPTIONS, PlayerSource, loadServerOverrides, saveServerOverride } from "@/lib/playerServers";

const UpdateServers = () => {
  const [overrides, setOverrides] = useState(loadServerOverrides());
  const [open, setOpen] = useState<PlayerSource | null>(null);
  const [draft, setDraft] = useState("");

  const save = (id: PlayerSource, value: string) => {
    saveServerOverride(id, value);
    setOverrides(loadServerOverrides());
    setOpen(null);
    toast.success(value.trim() ? "Server updated" : "Server restored");
  };

  return (
    <div className="space-y-1.5">
      {PLAYER_SOURCE_OPTIONS.map(({ id, label }) => (
        <div key={id} className="p-3 rounded-xl bg-card border border-border/30">
          <button className="w-full flex items-center gap-3 text-left" onClick={() => { setOpen(open === id ? null : id); setDraft(overrides[id] ?? ""); }}>
            <Server className="w-4 h-4 text-primary" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-foreground">{label}</p>
              <p className="text-[10px] text-muted-foreground truncate">{overrides[id] ?? "Built-in link"}</p>
            </div>
          </button>
          {open === id && (
            <div className="mt-3 space-y-2">
              <Input type="url" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="https://example.com/embed" aria-label={`${label} server link`} />
              <p className="text-[10px] text-muted-foreground">Paste only the server link. Cinider adds movie and episode IDs automatically.</p>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => save(id, draft)}>Update</Button>
                <Button size="sm" variant="secondary" onClick={() => save(id, "")}>Restore default</Button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default UpdateServers;
