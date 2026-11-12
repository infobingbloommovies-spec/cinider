import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { addTmdbWatchlist, getTvCode, listenRemote } from "@/lib/remoteLink";

/** Listens for phone-remote commands and applies them to this TV screen. */
const RemoteReceiver = () => {
  const navigate = useNavigate();
  useEffect(() => {
    if (/^\/remote/.test(window.location.pathname)) return;
    return listenRemote(getTvCode(), (c) => {
      if (c.t === "key") {
        if (c.key === "Home") return navigate("/home");
        if (c.key === "Back") return navigate(-1);
        const target = (document.activeElement as HTMLElement) || document.body;
        target.dispatchEvent(new KeyboardEvent("keydown", { key: c.key, bubbles: true, cancelable: true }));
        if (c.key === "Enter" && target !== document.body) target.click();
      } else if (c.t === "search") navigate(`/search?q=${encodeURIComponent(c.q)}`);
      else if (c.t === "open") navigate(c.kind === "tv" ? `/watch/tv/${c.id}/1/1` : `/watch/movie/${c.id}`);
      else if (c.t === "watchlist") { addTmdbWatchlist(c); toast.success(`Added "${c.title}" to Watchlist from phone`); }
    });
  }, [navigate]);
  return null;
};
export default RemoteReceiver;
