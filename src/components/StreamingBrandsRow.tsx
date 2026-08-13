import { Link } from "react-router-dom";

// TMDB watch-provider IDs used for the /search?provider= filter.
// Rendered as styled wordmarks so the rail never shows broken images.
const BRANDS = [
  { slug: "netflix",    label: "Netflix",     bg: "#0b0b0b", fg: "#E50914", providerId: 8 },
  { slug: "prime",      label: "prime video", bg: "#000814", fg: "#00A8E1", providerId: 9 },
  { slug: "tubi",       label: "tubi",        bg: "#5b21b6", fg: "#FCE305", providerId: 73 },
  { slug: "disney",     label: "Disney+",     bg: "#02264a", fg: "#ffffff", providerId: 337 },
  { slug: "dreamworks", label: "DreamWorks",  bg: "#0b1e3b", fg: "#7FC7FF", providerId: 521 },
  { slug: "imax",       label: "IMAX",        bg: "#000000", fg: "#ffffff", providerId: 0 },
];

/**
 * Streaming Universe rail — quick-access cards on the home page. Tapping a
 * card routes to search filtered by that streaming provider.
 */
const StreamingBrandsRow = () => (
  <section className="px-4 md:px-6 py-4">
    <div className="flex items-baseline justify-between mb-2">
      <h2 className="text-white text-sm font-bold tracking-tight">Streaming Universe</h2>
      <span className="text-[10px] text-white/45">Browse by service</span>
    </div>
    <div className="flex gap-2.5 overflow-x-auto scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
      {BRANDS.map((b) => (
        <Link
          key={b.slug}
          to={`/search?provider=${b.slug}`}
          className="group flex-shrink-0 w-[128px] h-[72px] rounded-xl overflow-hidden border border-white/10 grid place-items-center transition-transform hover:scale-[1.04]"
          style={{ background: b.bg }}
          aria-label={b.label}
        >
          <span
            className="px-2 text-center text-[13px] leading-tight font-extrabold uppercase tracking-[0.12em] drop-shadow-md"
            style={{ color: b.fg }}
          >
            {b.label}
          </span>
        </Link>
      ))}
    </div>
  </section>
);

export default StreamingBrandsRow;

// Exposed for other pages (search, etc.) that need to translate a slug into a
// TMDB watch-provider id.
export const BRAND_PROVIDER_MAP: Record<string, { label: string; providerId: number }> = Object.fromEntries(
  BRANDS.map((b) => [b.slug, { label: b.label, providerId: b.providerId }]),
);