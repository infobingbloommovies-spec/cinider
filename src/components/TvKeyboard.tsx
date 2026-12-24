import { Button } from "@/components/ui/button";

const ROWS = ["1234567890", "QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

interface Props {
  value: string;
  onChange: (v: string) => void;
  onSearch: () => void;
}

const TvKeyboard = ({ value, onChange, onSearch }: Props) => (
  <div className="hidden md:block rounded-xl border border-border bg-card p-2" aria-label="On-screen keyboard">
    <div className="space-y-1.5">
      {ROWS.map((row) => (
        <div key={row} className="flex justify-center gap-1">
          {row.split("").map((k) => (
            <Button key={k} type="button" variant="secondary"
              className="h-8 min-w-0 flex-1 p-0 text-xs font-semibold focus-visible:ring-2 focus-visible:ring-primary focus-visible:scale-105 transition-transform"
              onClick={() => onChange(value + k.toLowerCase())}>
              {k}
            </Button>
          ))}
        </div>
      ))}
      <div className="flex flex-wrap justify-center gap-1 pt-1">
        <Button type="button" variant="secondary" className="h-7 w-16 px-1 text-[10px] focus-visible:ring-2 focus-visible:ring-primary" onClick={() => onChange(value + " ")}>Space</Button>
        <Button type="button" variant="secondary" className="h-7 px-2 text-[10px] focus-visible:ring-2 focus-visible:ring-primary" onClick={() => onChange(value.slice(0, -1))}>Backspace</Button>
        <Button type="button" variant="secondary" className="h-7 px-2 text-[10px] focus-visible:ring-2 focus-visible:ring-primary" onClick={() => onChange("")}>Clear</Button>
        <Button type="button" className="h-7 px-3 text-[10px] focus-visible:ring-2 focus-visible:ring-primary" onClick={onSearch}>Search</Button>
      </div>
    </div>
  </div>
);

export default TvKeyboard;
