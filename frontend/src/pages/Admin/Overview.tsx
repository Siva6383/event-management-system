import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ErrorState, Loading } from "../../components/common/PageState";
import { useAsync } from "../../hooks/useAsync";
import { adminApi } from "../../services/api";
import { formatMoney } from "../../utils/format";

export default function Overview() {
  const { data, loading, error, reload } = useAsync(() => adminApi.overview(), []);
  if (loading && !data) return <Loading />;
  if (error || !data) return <ErrorState message={error ?? "No data"} onRetry={reload} />;
  const s = data.stats;
  const cards: [string, string | number][] = [
    ["Total events", s.totalEvents], ["Upcoming events", s.upcomingEvents], ["Total bookings", s.totalBookings],
    ["Seats available", s.availableSeats], ["Tickets sold", s.ticketsSold], ["Revenue", formatMoney(s.revenue)],
  ];
  const chart = data.seatUsage.map((e) => ({ name: e.name.length > 14 ? `${e.name.slice(0, 13)}…` : e.name, Sold: e.totalSeats - e.availableSeats, Available: e.availableSeats }));
  return (
    <>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {cards.map(([label, value]) => (
          <div key={label} className="panel !p-5"><dt className="label">{label}</dt><dd className="truncate font-display text-4xl tabular">{value}</dd></div>
        ))}
      </dl>
      <section className="panel mt-6" aria-label="Seat usage by event">
        <h2 className="font-display text-2xl">Seats by upcoming event</h2>
        {chart.length === 0 ? <p className="mt-4 text-paper/60">No upcoming events to chart.</p> : (
          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart}>
                <CartesianGrid stroke="rgba(239,230,214,.08)" vertical={false} />
                <XAxis dataKey="name" stroke="#efe6d6aa" fontSize={12} /><YAxis stroke="#efe6d6aa" fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "#21172f", border: "1px solid #efe6d622", borderRadius: 12 }} cursor={{ fill: "rgba(239,230,214,.05)" }} />
                <Bar dataKey="Sold" stackId="a" fill="#d8b26a" /><Bar dataKey="Available" stackId="a" fill="#e2476c" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </>
  );
}
