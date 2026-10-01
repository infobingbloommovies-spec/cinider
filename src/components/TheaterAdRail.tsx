import NativeAd from "./NativeAd";

const TheaterAdRail = () => (
  <aside className="hidden lg:flex min-w-0 flex-col gap-4" aria-label="Sponsored content">
    <h2 className="text-[10px] font-bold uppercase text-muted-foreground">Sponsored</h2>
    {Array.from({ length: 5 }).map((_, index) => (
      <div
        key={index}
        className="min-h-[168px] overflow-hidden rounded-md border border-border bg-card p-2 transition-colors focus-within:border-primary hover:border-primary/50"
      >
        <NativeAd inline height={152} desktopHeight={152} />
      </div>
    ))}
  </aside>
);

export default TheaterAdRail;