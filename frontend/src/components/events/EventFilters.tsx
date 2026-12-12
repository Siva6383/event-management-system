import { Search } from "lucide-react";
import { CATEGORIES, EventFilters } from "../../types";

interface Props { value: EventFilters; onChange: (f: EventFilters) => void }

export default function EventFiltersBar({ value, onChange }: Props) {
  const set = (patch: EventFilters) => onChange({ ...value, ...patch });
  return (
    <section className="panel" aria-label="Search and filters">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-paper/40" size={18} />
        <input className="input !pl-11" type="search" placeholder="Search by event or venue" aria-label="Search events"
          value={value.q ?? ""} onChange={(e) => set({ q: e.target.value })} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Category">
        <button className="chip" aria-pressed={!value.category} onClick={() => set({ category: "" })}>All</button>
        {CATEGORIES.map((c) => (
          <button key={c} className="chip" aria-pressed={value.category === c} onClick={() => set({ category: c })}>{c}</button>
        ))}
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div><label className="label" htmlFor="from">From date</label><input id="from" type="date" className="input" value={value.from ?? ""} onChange={(e) => set({ from: e.target.value })} /></div>
        <div><label className="label" htmlFor="to">To date</label><input id="to" type="date" className="input" value={value.to ?? ""} onChange={(e) => set({ to: e.target.value })} /></div>
        <div><label className="label" htmlFor="minPrice">Min price (₹)</label><input id="minPrice" type="number" min={0} className="input" value={value.minPrice ?? ""} onChange={(e) => set({ minPrice: e.target.value })} /></div>
        <div><label className="label" htmlFor="maxPrice">Max price (₹)</label><input id="maxPrice" type="number" min={0} className="input" value={value.maxPrice ?? ""} onChange={(e) => set({ maxPrice: e.target.value })} /></div>
      </div>
    </section>
  );
}
