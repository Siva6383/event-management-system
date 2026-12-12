import { Minus, Plus } from "lucide-react";

interface Props { value: number; min?: number; max: number; onChange: (n: number) => void }

/** Whole-number ticket selector. Cannot go below `min` or above `max`. */
export default function QuantityStepper({ value, min = 1, max, onChange }: Props) {
  const btn = "grid h-11 w-11 place-items-center rounded-full border border-paper/25 transition hover:border-gold hover:text-gold disabled:opacity-30 disabled:hover:border-paper/25 disabled:hover:text-paper";
  return (
    <div className="inline-flex items-center gap-4" role="group" aria-label="Ticket quantity">
      <button type="button" className={btn} aria-label="Decrease tickets" disabled={value <= min} onClick={() => onChange(value - 1)}><Minus size={16} /></button>
      <output className="tabular w-10 text-center font-display text-3xl" aria-live="polite">{value}</output>
      <button type="button" className={btn} aria-label="Increase tickets" disabled={value >= max} onClick={() => onChange(value + 1)}><Plus size={16} /></button>
    </div>
  );
}
