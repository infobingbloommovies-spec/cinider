import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

interface AdSlotProps {
  id?: string;
  width?: number;
  height?: number;
  className?: string;
}

const AD_HTML = `<!doctype html>
<html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;width:468px;height:60px;overflow:hidden;background:transparent}*{box-sizing:border-box}</style></head>
<body>
<script>
  atOptions = {
    'key' : '2ab8ad74a3e32df9ad7497afd9faf48b',
    'format' : 'iframe',
    'height' : 60,
    'width' : 468,
    'params' : {}
  };
</script>
<script data-cfasync="false" src="https://bancadeltempoidea.org/22/2ab8ad74a3e32df9ad7497afd9faf48b"></script>
<script>
  (function () {
    function reportFill() {
      var hasFrame = Array.from(document.querySelectorAll('iframe')).some(function (frame) {
        var src = frame.getAttribute('src');
        return Boolean(src && src !== 'about:blank');
      });
      var hasCreative = hasFrame ||
        Boolean(document.querySelector('img, video, object, canvas, ins, a')) ||
        Boolean(document.body.innerText && document.body.innerText.trim());
      parent.postMessage({ type: 'cinider-ad-slot', filled: hasCreative }, '*');
    }
    new MutationObserver(reportFill).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('load', function () { setTimeout(reportFill, 300); });
    setTimeout(reportFill, 1200);
  })();
</script>
</body></html>`;

const AdSlot = ({ id, width = 468, height = 60, className = "" }: AdSlotProps) => {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [providerFilled, setProviderFilled] = useState(false);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.source !== frameRef.current?.contentWindow) return;
      if (event.data?.type !== "cinider-ad-slot" || typeof event.data.filled !== "boolean") return;
      setProviderFilled(event.data.filled);
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return (
    <div
      id={id}
      aria-label="Advertisement"
      className={`relative mx-auto my-3 flex w-full max-w-[468px] items-center justify-center overflow-hidden rounded-lg border border-border/70 bg-card/80 ${className}`}
      style={{ height: `${height}px` }}
    >
      {!providerFilled && (
        <Link
          to="/movies"
          aria-label="Cinider promotion: browse movies and shows"
          tabIndex={-1}
          className="absolute inset-0 z-10 flex items-center gap-3 bg-gradient-to-r from-card via-card to-primary/15 px-3 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary text-sm font-black text-primary-foreground">C</span>
          <span className="min-w-0 flex-1 text-left">
            <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-primary">Cinider feature</span>
            <span className="block truncate text-xs font-semibold">Discover movies, shows, and live channels</span>
          </span>
          <span className="shrink-0 rounded-md border border-primary/40 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-foreground">
            Explore
          </span>
        </Link>
      )}
      <iframe
        ref={frameRef}
        title="Advertisement"
        width={width}
        height={height}
        srcDoc={AD_HTML}
        sandbox="allow-scripts"
        referrerPolicy="strict-origin-when-cross-origin"
        tabIndex={-1}
        className={`absolute inset-0 z-20 block max-w-full border-0 bg-transparent ${providerFilled ? "" : "pointer-events-none"}`}
        style={{ width: `${width}px`, height: `${height}px` }}
      />
    </div>
  );
};

export default AdSlot;
export { AdSlot };
