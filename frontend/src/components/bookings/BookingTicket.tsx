import { Link } from "react-router-dom";
import { Booking } from "../../types";
import { formatDate, formatMoney, formatTime, isPast } from "../../utils/format";

interface Props { booking: Booking; onCancel: (b: Booking) => void }

/** A booking rendered as a paper ticket, with its status and cancel action. */
export default function BookingTicket({ booking, onCancel }: Props) {
  const { event } = booking;
  const cancelled = booking.status === "cancelled";
  const canCancel = !cancelled && event && !isPast(event.date);
  return (
    <article className={`stub flex flex-col sm:flex-row ${cancelled ? "opacity-60" : ""}`} style={{ ["--cut" as string]: "50%" }}>
      <div className="flex-1 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${cancelled ? "bg-ink/10 text-ink/60" : "bg-ink text-gold"}`}>{cancelled ? "Cancelled" : "Confirmed"}</span>
          <span className="text-xs tracking-[0.16em] text-ink/55">BOOKING {booking._id.slice(-8).toUpperCase()}</span>
        </div>
        <h3 className="mt-3 font-display text-2xl">{event ? event.name : "Event removed"}</h3>
        <p className="text-sm text-ink/65">{event ? `${formatDate(event.date)} · ${formatTime(event.date)} · ${event.venue}` : "This event is no longer listed."}</p>
        <dl className="mt-4 grid grid-cols-3 gap-4 text-sm">
          <div><dt className="text-[11px] uppercase tracking-[0.14em] text-ink/50">Tickets</dt><dd className="font-display text-xl tabular">{booking.tickets}</dd></div>
          <div><dt className="text-[11px] uppercase tracking-[0.14em] text-ink/50">Total</dt><dd className="font-display text-xl tabular">{formatMoney(booking.totalPrice)}</dd></div>
          <div><dt className="text-[11px] uppercase tracking-[0.14em] text-ink/50">Booked on</dt><dd className="text-sm">{formatDate(booking.bookedAt)}</dd></div>
        </dl>
      </div>
      <div className="flex flex-row items-center justify-between gap-3 border-t-2 border-dashed border-ink/25 p-5 sm:w-56 sm:flex-col sm:items-stretch sm:justify-center sm:border-l-2 sm:border-t-0">
        <div className="barcode hidden w-full sm:block" aria-hidden />
        {event && <Link to={`/events/${event._id}`} className="btn btn-ghost !border-ink/30 !py-2 !text-ink hover:!border-ink">View event</Link>}
        {canCancel && <button className="btn btn-rose !py-2" onClick={() => onCancel(booking)}>Cancel booking</button>}
      </div>
    </article>
  );
}
