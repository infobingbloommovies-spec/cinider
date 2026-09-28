import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Radio, Tv } from "lucide-react";
import { loadChannels, subscribeChannels, type CustomChannel } from "@/lib/customLiveChannels";

/** Home Live TV row — mirrors the channels added on the Live TV page. */
const LiveTvRow = () => {
  const [channels, setChannels] = useState<CustomChannel[]>(loadChannels);
  useEffect(() => subscribeChannels(() => setChannels(loadChannels())), []);

  return (
    <section className="mt-6 md:mt-10 px-[5%]">
      <div className="mb-2 flex items-end justify-between md:mb-4">
        <h2 className="text-base font-bold text-foreground md:text-2xl flex items-center gap-2">
          <Radio className="h-4 w-4 md:h-5 md:w-5 text-primary" /> Live TV
        </h2>
        <Link to="/live-tv" className="text-xs text-primary/90 hover:text-primary md:text-sm">All ›</Link>
      </div>
      <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-hide -mx-1 px-1">
        {channels.map((ch) => (
          <Link key={ch.id} to={`/live-tv?ch=${encodeURIComponent(ch.id)}`} className="group flex-shrink-0 w-[120px] sm:w-[140px] md:w-[160px]">
            <div className="aspect-video rounded-lg overflow-hidden relative shadow-md ring-1 ring-border bg-muted transition-transform duration-200 group-hover:-translate-y-1">
              {ch.logo ? (
                <img src={ch.logo} alt={ch.name} loading="lazy" className="absolute inset-0 w-full h-full object-contain p-3" />
              ) : (
                <div className="absolute inset-0 grid place-items-center text-muted-foreground"><Tv className="h-7 w-7" /></div>
              )}
              <div className="absolute top-1 left-1 rounded-sm bg-primary px-1.5 py-[1px] text-[8px] font-bold uppercase tracking-wide text-primary-foreground">LIVE</div>
            </div>
            <p className="mt-1 text-[11px] md:text-xs font-medium text-foreground line-clamp-1 group-hover:text-primary">{ch.name}</p>
          </Link>
        ))}
        <Link to="/live-tv" className="flex-shrink-0 w-[120px] sm:w-[140px] md:w-[160px]">
          <div className="aspect-video rounded-lg border-2 border-dashed border-border hover:border-primary text-muted-foreground hover:text-primary grid place-items-center">
            <Plus className="h-6 w-6" />
          </div>
          <p className="mt-1 text-[11px] md:text-xs font-medium text-muted-foreground">Add channel</p>
        </Link>
      </div>
    </section>
  );
};

export default LiveTvRow;
