import { Button } from "@/components/ui/button";

const ROWS = ["1234567890", "QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

interface Props {
  value: string;
  onChange: (v: string) => void;
  onSearch: () => void;
}

const TvKeyboard = ({ value, onChange, onSearch }: Props) => (
  <div className="hidden md:block mb-5 rounded-2xl border border-border bg-card p-4" aria-label="On-screen keyboard">
    <div className="space-y-2">
      {ROWS.map((row) => (
        <div key={row} className="flex justify-center gap-2">
          {row.split("").map((k) => (
            <Button key={k} type="button" variant="secondary"
              className="h-11 w-11 text-base font-semibold focus-visible:ring-4 focus-visible:ring-primary focus-visible:scale-110 transition-transform"
              onClick={() => onChange(value + k.toLowerCase())}>
              {k}
            </Button>
          ))}
        </div>
      ))}
      <div className="flex justify-center gap-2 pt-1">
        <Button type="button" variant="secondary" className="h-11 w-64 focus-visible:ring-4 focus-visible:ring-primary" onClick={() => onChange(value + " ")}>Space</Button>
        <Button type="button" variant="secondary" className="h-11 focus-visible:ring-4 focus-visible:ring-primary" onClick={() => onChange(value.slice(0, -1))}>Backspace</Button>
        <Button type="button" variant="secondary" className="h-11 focus-visible:ring-4 focus-visible:ring-primary" onClick={() => onChange("")}>Clear</Button>
        <Button type="button" className="h-11 px-8 focus-visible:ring-4 focus-visible:ring-primary" onClick={onSearch}>Search</Button>
      </div>
    </div>
  </div>
);

export default TvKeyboard;
