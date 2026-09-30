import { useState } from "react";
import { Download } from "lucide-react";
import DownloadSourceSheet from "./DownloadSourceSheet";

interface Props {
  type: "movie" | "tv" | "anime";
  tmdbId: string;
  title: string;
  year?: string;
  season?: number;
  episode?: number;
  id?: string;
  poster?: string | null;
  backdrop?: string | null;
  size?: "sm" | "md" | "icon";
}

const DownloadButton = ({ type, tmdbId, title, year, season, episode, poster, backdrop, size = "md" }: Props) => {
  const itemId = `${type}-${tmdbId}${season ? `-s${season}-e${episode ?? 1}` : ""}`;
  const [sourceOpen, setSourceOpen] = useState(false);

  const sheet = (
    <DownloadSourceSheet
      open={sourceOpen}
      onOpenChange={setSourceOpen}
      type={type}
      tmdbId={tmdbId}
      title={title}
      year={year}
      season={season}
      episode={episode}
      itemId={itemId}
      poster={poster}
      backdrop={backdrop}
    />
  );

  if (size === "icon") {
    return (
      <>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setSourceOpen(true); }}
          data-tv-focus="true"
          className="w-6 h-6 grid place-items-center rounded-full bg-background/70 hover:bg-primary outline-none transition focus-visible:ring-4 focus-visible:ring-ring/50 focus-visible:scale-110"
          aria-label="Download episode"
        >
          <Download className="w-3 h-3 text-foreground" strokeWidth={2.5} />
        </button>
        {sheet}
      </>
    );
  }

  const padding = size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm";
  const icon = size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4";

  return (
    <>
      <button
        onClick={() => setSourceOpen(true)}
        data-tv-focus="true"
        className={`inline-flex items-center gap-2 rounded-lg bg-primary font-semibold text-primary-foreground outline-none transition-all hover:scale-[1.02] focus-visible:ring-4 focus-visible:ring-ring/50 focus-visible:scale-105 ${padding}`}
      >
        <Download className={icon} />
        Download
      </button>
      {sheet}
    </>
  );
};

export default DownloadButton;
