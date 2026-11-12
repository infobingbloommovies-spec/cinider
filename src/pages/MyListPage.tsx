import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";
import ContentCard from "@/components/ContentCard";
import { useMyList } from "@/hooks/useMyList";
import { Bookmark, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { img } from "@/lib/tmdb";
import { loadTmdbWatchlist, removeTmdbWatchlist } from "@/lib/remoteLink";

const MyListPage = () => {
  const list = useMyList();
  const [titles, setTitles] = useState(loadTmdbWatchlist);
  useEffect(() => { const f = () => setTitles(loadTmdbWatchlist()); window.addEventListener("mylist-updated", f); return () => window.removeEventListener("mylist-updated", f); }, []);

  return (
    <AppLayout>
      <SEO title="Watchlist – Cinider" description="Your saved movies and shows on Cinider — pick up where you left off." />
      <div className="px-6 pt-6 pb-4">
        <h1 className="text-2xl font-bold text-foreground mb-1">Watchlist</h1>
        <p className="text-sm text-muted-foreground">
          {list.length} saved video{list.length !== 1 ? "s" : ""}
        </p>
      </div>
      {titles.length > 0 && (
        <div className="grid grid-cols-3 gap-3 px-6 pb-6 sm:grid-cols-5 lg:grid-cols-8">
          {titles.map((t) => (
            <div key={`${t.kind}-${t.id}`} className="group relative">
              <Link to={t.kind === "tv" ? `/watch/tv/${t.id}/1/1` : `/watch/movie/${t.id}`} className="block overflow-hidden rounded-xl bg-muted outline-none focus-visible:ring-4 focus-visible:ring-primary">
                <img src={img(t.poster, "w300")} alt={t.title} className="aspect-[2/3] w-full object-cover" />
              </Link>
              <p className="mt-1 truncate text-xs font-semibold text-foreground">{t.title}</p>
              <button onClick={() => removeTmdbWatchlist(t.kind, t.id)} aria-label={`Remove ${t.title}`} className="absolute right-1 top-1 rounded-full bg-background/80 p-1 text-muted-foreground hover:text-destructive"><X className="h-3 w-3" /></button>
            </div>
          ))}
        </div>
      )}
      {list.length === 0 && titles.length > 0 ? null : list.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-muted-foreground gap-3">
          <Bookmark className="w-12 h-12" />
          <p className="text-sm font-medium">Your watchlist is empty</p>
          <p className="text-xs">Tap + on any video to save it here</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 px-6 pb-8">
          {list.map((v) => (
            <ContentCard key={v.id} video={v} />
          ))}
        </div>
      )}
    </AppLayout>
  );
};

export default MyListPage;
