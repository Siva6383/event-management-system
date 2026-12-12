import { ArrowRight, Search } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ErrorState, Loading } from "../../components/common/PageState";
import EventCard from "../../components/events/EventCard";
import { useAsync } from "../../hooks/useAsync";
import { eventsApi } from "../../services/api";
import { CATEGORIES, EventItem } from "../../types";
import { formatDate, formatDay, formatMonth, formatPrice, formatTime, soldPercent } from "../../utils/format";
import { categoryTheme } from "../../utils/theme";

const collections = {
  "This week": (e: EventItem) => new Date(e.date).getTime() - Date.now() < 7 * 86_400_000,
  "Under ₹1,000": (e: EventItem) => e.ticketPrice < 1000,
  "Last few seats": (e: EventItem) => e.availableSeats > 0 && e.availableSeats <= Math.max(10, e.totalSeats * 0.15),
} as const;

function HeroTicket({ event }: { event: EventItem }) {
  const { gradient } = categoryTheme[event.category];
  return (
    <Link to={`/events/${event._id}`} aria-label={`Next up: ${event.name}`} className="stub block w-full max-w-sm rotate-[4deg] shadow-[0_40px_80px_-20px_rgba(0,0,0,.7)] transition duration-500 hover:rotate-0" style={{ ["--cut" as string]: "62%" }}>
      <div className="p-7 text-paper" style={{ background: gradient }}>
        <p className="text-xs uppercase tracking-[0.25em] opacity-80">Next up</p>
        <p className="mt-6 line-clamp-3 font-display text-4xl leading-tight">{event.name}</p>
      </div>
      <div className="p-7 pb-6">
        <div className="flex items-end justify-between">
          <div><p className="font-display text-5xl leading-none tabular">{formatDay(event.date)}</p><p className="text-xs uppercase tracking-[0.2em] text-ink/60">{formatMonth(event.date)} · {formatTime(event.date)}</p></div>
          <p className="font-display text-3xl tabular">{formatPrice(event.ticketPrice)}</p>
        </div>
        <div className="perforation mt-6 pt-4"><div className="barcode" aria-hidden /><p className="mt-2 truncate text-[10px] tracking-[0.3em] text-ink/55">{event.eventCode} · {event.venue}</p></div>
      </div>
    </Link>
  );
}

const Section = ({ title, kicker, action, children }: { title: string; kicker: string; action?: React.ReactNode; children: React.ReactNode }) => (
  <section className="mt-28">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><p className="label !mb-2 !text-gold">{kicker}</p><h2 className="font-display text-4xl sm:text-5xl">{title}</h2></div>{action}
    </div>
    {children}
  </section>
);

export default function Home() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [collection, setCollection] = useState<keyof typeof collections>("This week");
  const { data: events, loading, error, reload } = useAsync(() => eventsApi.list(), []);

  const featured = events?.slice(0, 3) ?? [];
  const trending = useMemo(() => [...(events ?? [])].sort((a, b) => soldPercent(b.totalSeats, b.availableSeats) - soldPercent(a.totalSeats, a.availableSeats)).slice(0, 3), [events]);
  const inCollection = useMemo(() => (events ?? []).filter(collections[collection]).slice(0, 3), [events, collection]);
  const counts = useMemo(() => Object.fromEntries(CATEGORIES.map((c) => [c, (events ?? []).filter((e) => e.category === c).length])), [events]);

  const search = (e: FormEvent) => { e.preventDefault(); navigate(`/events?q=${encodeURIComponent(q)}`); };

  return (
    <div className="pb-8">
      <section className="grid items-center gap-12 pt-14 lg:grid-cols-[1.3fr_1fr] lg:pt-24">
        <div>
          <p className="label !text-gold">Live events · No hidden fees</p>
          <h1 className="font-display text-[clamp(3rem,9vw,7rem)] font-medium leading-[0.95] tracking-tight">Some nights are <em className="font-normal text-gold">worth</em> the ticket.</h1>
          <p className="mt-6 max-w-lg text-lg text-paper/65">Concerts, theatre, comedy and festivals, booked in a few taps. Pick your seats, pay the price you see, cancel any time before curtain-up.</p>
          <form onSubmit={search} className="mt-9 flex max-w-xl flex-col gap-3 sm:flex-row" role="search">
            <div className="relative flex-1"><Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-paper/40" size={18} /><input className="input !rounded-full !pl-11" placeholder="Search an event or venue" aria-label="Search events" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <button className="btn btn-gold">Find tickets <ArrowRight size={16} /></button>
          </form>
        </div>
        <div className="flex justify-center lg:justify-end">{events?.[0] ? <HeroTicket event={events[0]} /> : <div className="stub h-80 w-72 rotate-3 opacity-60" aria-hidden />}</div>
      </section>

      <Section kicker="Browse" title="Every kind of night">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {CATEGORIES.map((c) => {
            const { icon: Icon, gradient } = categoryTheme[c];
            return (
              <li key={c}>
                <Link to={`/events?category=${c}`} className="group relative block overflow-hidden rounded-2xl p-4 transition hover:-translate-y-1" style={{ background: gradient }}>
                  <Icon size={26} strokeWidth={1.4} className="transition group-hover:scale-110" />
                  <p className="mt-8 font-display text-xl">{c}</p>
                  <p className="text-xs opacity-75"><span className="tabular">{counts[c] ?? 0}</span> upcoming</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>

      {loading && !events ? <Loading label="Setting the stage" /> : error ? <div className="mt-20"><ErrorState message={error} onRetry={reload} /></div> : (
        <>
          <Section kicker="Featured" title="Coming up soon" action={<Link to="/events" className="text-sm text-gold hover:underline">See all events →</Link>}>
            {featured.length ? <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{featured.map((e) => <EventCard key={e._id} event={e} />)}</div>
              : <p className="text-paper/60">No upcoming events yet. Check back soon.</p>}
          </Section>

          <Section kicker="Trending" title="Selling fastest">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{trending.map((e) => <EventCard key={e._id} event={e} />)}</div>
          </Section>

          <Section kicker="Collections" title="Curated for you">
            <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Collections">
              {(Object.keys(collections) as (keyof typeof collections)[]).map((c) => <button key={c} className="chip" aria-pressed={collection === c} onClick={() => setCollection(c)}>{c}</button>)}
            </div>
            {inCollection.length ? <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{inCollection.map((e) => <EventCard key={e._id} event={e} />)}</div>
              : <p className="text-paper/60">Nothing in “{collection}” right now. Try another collection.</p>}
          </Section>
        </>
      )}
      <p className="sr-only">Next event date {events?.[0] ? formatDate(events[0].date) : "unknown"}</p>
    </div>
  );
}
