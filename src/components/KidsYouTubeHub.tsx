import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Play, X } from "lucide-react";
import { KIDS_SECTIONS, searchKidsVideos, type KidsVideo } from "@/lib/kidsVideos";

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

const KidsRow = ({ title, query, onPlay }: { title: string; query: string; onPlay: (v: KidsVideo) => void }) => {
  const { data = [], isLoading } = useQuery({ queryKey: ["kids-yt", query], queryFn: () => searchKidsVideos(query), staleTime: 1000 * 60 * 60 });
  if (!isLoading && data.length === 0) return null;
  return (
    <section className="px-4 py-3 md:px-6">
      <h2 className="mb-3 text-lg font-extrabold text-foreground md:text-2xl">{title}</h2>
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="aspect-video w-60 shrink-0 animate-pulse rounded-xl bg-muted md:w-72" />)
          : data.map((v) => (
              <button key={v.id} onClick={() => onPlay(v)}
                className="group w-60 shrink-0 text-left outline-none md:w-72">
                <div className="relative aspect-video overflow-hidden rounded-xl bg-muted ring-primary transition group-hover:scale-[1.03] group-focus-visible:scale-[1.05] group-focus-visible:ring-4">
                  <img src={v.thumbnail} alt={v.title} loading="lazy" className="h-full w-full object-cover" />
                  <span className="absolute bottom-1.5 right-1.5 rounded bg-background/80 px-1.5 text-xs font-bold text-foreground">{fmt(v.duration)}</span>
                  <span className="absolute inset-0 grid place-items-center opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground"><Play className="h-5 w-5 fill-current" /></span>
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm font-bold text-foreground">{v.title}</p>
                <p className="text-xs text-muted-foreground">{v.channel}</p>
              </button>
            ))}
      </div>
    </section>
  );
};

/** YouTube video rows shown on Home for Kids profiles. */
const KidsYouTubeHub = () => {
  const [playing, setPlaying] = useState<KidsVideo | null>(null);
  return (
    <div className="py-2">
      <div className="px-4 pb-1 pt-4 md:px-6">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-primary">Kids zone</p>
        <h1 className="text-2xl font-extrabold text-foreground md:text-4xl">Fun videos to watch</h1>
      </div>
      {KIDS_SECTIONS.map((s) => <KidsRow key={s.query} {...s} onPlay={setPlaying} />)}
      {playing && (
        <div className="fixed inset-0 z-[90] flex flex-col bg-background">
          <div className="flex items-center justify-between gap-3 p-3">
            <p className="truncate text-base font-bold text-foreground">{playing.title}</p>
            <button autoFocus onClick={() => setPlaying(null)} aria-label="Close video"
              className="grid h-12 w-12 place-items-center rounded-full bg-muted text-foreground outline-none focus-visible:ring-4 focus-visible:ring-primary"><X className="h-6 w-6" /></button>
          </div>
          <iframe className="flex-1 border-0" src={`https://www.youtube-nocookie.com/embed/${playing.id}?autoplay=1&rel=0&modestbranding=1`}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen title={playing.title} />
        </div>
      )}
    </div>
  );
};
export default KidsYouTubeHub;
