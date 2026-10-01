import NativeAd from "./NativeAd";

const TheaterAdRail = () => (
  <aside className="hidden lg:flex min-w-0 flex-col gap-3" aria-label="Sponsored content" data-tv-zone="ads">
    <h2 className="text-[10px] font-bold uppercase text-muted-foreground">Sponsored</h2>
    {Array.from({ length: 5 }).map((_, index) => (
      <div
        key={index}
        tabIndex={0}
        role="group"
        aria-label={`Sponsored item ${index + 1} of 5`}
        data-tv-focus="true"
        className="group min-h-[168px] overflow-hidden rounded-md border border-border bg-card p-1.5 outline-none transition duration-200 hover:border-primary/60 focus-visible:-translate-y-0.5 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-ring/40 focus-visible:shadow-[0_0_28px_hsl(var(--primary)/0.32)]"
      >
        <NativeAd inline height={152} desktopHeight={152} />
      </div>
    ))}
  </aside>
);

export default TheaterAdRail;