import { CalendarDays, MapPin, Ticket } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import QuantityStepper from "../../components/common/QuantityStepper";
import { ErrorState, Loading } from "../../components/common/PageState";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useAsync } from "../../hooks/useAsync";
import { errorMessage, eventsApi } from "../../services/api";
import { formatDate, formatMoney, formatPrice, formatTime, isPast, soldPercent } from "../../utils/format";
import { categoryTheme } from "../../utils/theme";

export default function EventDetails() {
  const { id = "" } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { data: event, loading, error, reload, setData } = useAsync(() => eventsApi.get(id), [id]);
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (event) setQty((q) => Math.min(Math.max(q, 1), Math.max(event.availableSeats, 1))); }, [event]);

  if (loading && !event) return <Loading label="Loading event" />;
  if (error || !event) return <div className="py-20"><ErrorState message={error ?? "Event not found"} onRetry={reload} /></div>;

  const { icon: Icon, gradient } = categoryTheme[event.category];
  const past = isPast(event.date);
  const soldOut = event.availableSeats === 0;
  const bookable = !past && !soldOut;
  const total = event.ticketPrice * qty;

  const confirm = async () => {
    if (!user) return navigate("/login", { state: { from: `/events/${event._id}` } });
    setBusy(true);
    try {
      await eventsApi.book(event._id, qty);
      toast(`Booked ${qty} ticket${qty > 1 ? "s" : ""} for ${event.name}.`);
      navigate("/my-bookings");
    } catch (e) {
      toast(errorMessage(e), "error");
      reload(); // seats may have changed — show the real number
    } finally { setBusy(false); }
  };

  return (
    <div className="grid gap-10 py-12 lg:grid-cols-[1.25fr_1fr]">
      <section>
        <div className="relative flex min-h-[18rem] items-end overflow-hidden rounded-3xl p-8" style={{ background: gradient }}>
          <Icon className="absolute -right-6 -top-6 opacity-20" size={260} strokeWidth={0.8} />
          <div className="relative">
            <span className="rounded-full bg-ink/60 px-3 py-1 text-xs backdrop-blur">{event.category}</span>
            <h1 className="mt-4 font-display text-5xl leading-[1.05] sm:text-6xl">{event.name}</h1>
          </div>
        </div>
        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-paper/75">{event.description}</p>
        <dl className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="panel !p-5"><dt className="label flex items-center gap-2"><CalendarDays size={14} />Date & time</dt><dd className="font-display text-2xl">{formatDate(event.date)}</dd><dd className="text-paper/60">{formatTime(event.date)}</dd></div>
          <div className="panel !p-5"><dt className="label flex items-center gap-2"><MapPin size={14} />Venue</dt><dd className="font-display text-2xl">{event.venue}</dd><dd className="text-paper/60">Event code {event.eventCode}</dd></div>
        </dl>
      </section>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="stub p-6 sm:p-8" style={{ ["--cut" as string]: "58%" }}>
          <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-ink/50"><Ticket size={14} />Booking summary</p>
          <div className="mt-5 flex items-end justify-between">
            <div><p className="text-xs text-ink/55">Price per ticket</p><p className="font-display text-4xl tabular">{formatPrice(event.ticketPrice)}</p></div>
            <div className="text-right text-sm"><p className="tabular font-semibold">{event.availableSeats} left</p><p className="text-ink/55">of {event.totalSeats}</p></div>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink/10" aria-hidden><div className="h-full bg-ink" style={{ width: `${soldPercent(event.totalSeats, event.availableSeats)}%` }} /></div>

          <div className="perforation mt-7 pt-6 text-paper">
            {bookable ? (
              <>
                <div className="flex items-center justify-between text-ink">
                  <span className="text-sm font-medium">Tickets</span>
                  <div className="text-ink [&_button]:border-ink/30 [&_button:hover]:border-ink [&_button:hover]:text-ink"><QuantityStepper value={qty} max={event.availableSeats} onChange={setQty} /></div>
                </div>
                <div className="mt-6 flex items-end justify-between text-ink">
                  <span className="text-sm font-medium">Total</span>
                  <span className="font-display text-4xl tabular" data-testid="total">{formatMoney(total)}</span>
                </div>
                <p className="mt-1 text-right text-xs text-ink/50">No booking fees. Taxes included.</p>
                <button className="btn mt-6 w-full !bg-ink text-paper hover:!bg-plum2" onClick={confirm} disabled={busy}>{busy ? "Booking…" : user ? "Confirm booking" : "Log in to book"}</button>
              </>
            ) : (
              <p className="text-center font-display text-2xl text-ink">{past ? "This event has finished" : "Sold out"}</p>
            )}
          </div>
          <div className="barcode mt-6" aria-hidden />
        </div>
        <p className="mt-4 text-center text-sm text-paper/50">Free cancellation until the event starts. <Link to="/events" className="text-gold hover:underline">Browse more</Link></p>
      </aside>
    </div>
  );
}
