import AdSlot from "./AdSlot";

interface InlineAdRowProps {
  count?: number;
  slot?: number;
  className?: string;
}

const InlineAdRow = ({ slot, className }: InlineAdRowProps) => (
  <section aria-label="Advertisement" className={className}>
    <AdSlot id={slot ? `inline-ad-${slot}` : undefined} width={468} height={60} />
  </section>
);
export default InlineAdRow;
export { InlineAdRow };
