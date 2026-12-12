import { Link } from "react-router-dom";
import { CalendarDays, MapPin } from "lucide-react";
import { EventItem } from "../../types";
import { formatDate, formatDay, formatMonth, formatPrice, formatTime, soldPercent } from "../../utils/format";
import { categoryTheme } from "../../utils/theme";

/** The signature ticket-stub card used everywhere events are listed. */
export default function EventCard({ event }: { event: EventItem }) {
  const { icon: Icon, gradient } = categoryTheme[event.category];
  const soldOut = event.availableSeats === 0;
  const low = !soldOut && event.availableSeats <= Math.max(5, event.totalSeats * 0.1);
  return (
    <article className="stub group flex h-full flex-col transition duration-300 hover:-translate-y-1">
      <div className="relative flex h-40 items-end justify-between p-5 text-paper" style={{ background: gradient }}>
        <Icon className="absolute right-4 top-4 opacity-30 transition group-hover:scale-110 group-hover:opacity-50" size={64} strokeWidth={1.2} />
        <div className="leading-none">
          <p className="font-display text-5xl tabular">{formatDay(event.date)}</p>
          <p className="mt-1 text-xs uppercase tracking-[0.2em]">{formatMonth(event.date)}</p>
        </div>
        <span className="rounded-full bg-ink/60 px-3 py-1 text-xs backdrop-blur">{event.category}</span>
      </div>
      <div className="flex flex-1 flex-col p-5 pb-4">
        <h3 className="line-clamp-2 font-display text-2xl leading-tight">{event.name}</h3>
        <p className="mt-3 flex items-center gap-2 text-sm text-ink/70"><MapPin size={14} className="shrink-0" /><span className="truncate">{event.venue}</span></p>
        <p className="mt-1 flex items-center gap-2 text-sm text-ink/70"><CalendarDays size={14} className="shrink-0" />{formatDate(event.date)} · {formatTime(event.date)}</p>
        <div className="perforation mt-5 pt-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-ink/50">From</p>
              <p className="font-display text-2xl tabular">{formatPrice(event.ticketPrice)}</p>
            </div>
            <p className={`text-right text-xs ${soldOut ? "font-semibold text-rose" : low ? "font-semibold text-[#b4541f]" : "text-ink/60"}`}>
              {soldOut ? "Sold out" : <><span className="tabular">{event.availableSeats}</span> seats left</>}
            </p>
          </div>
          <div className="mt-1 h-1 overflow-hidden rounded-full bg-ink/10" aria-hidden><div className="h-full bg-ink/70" style={{ width: `${soldPercent(event.totalSeats, event.availableSeats)}%` }} /></div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <div><div className="barcode w-24" aria-hidden /><p className="mt-1 text-[10px] tracking-[0.2em] text-ink/55">{event.eventCode}</p></div>
            {soldOut
              ? <span className="btn !bg-ink/10 !py-2.5 !text-ink/50" aria-disabled>Sold out</span>
              : <Link to={`/events/${event._id}`} className="btn !bg-ink !py-2.5 text-paper hover:!bg-plum2">Book Now</Link>}
          </div>
        </div>
      </div>
    </article>
  );
}
