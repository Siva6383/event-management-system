import { ErrorState, Loading } from "../../components/common/PageState";
import { useAsync } from "../../hooks/useAsync";
import { adminApi } from "../../services/api";
import { formatDate, formatMoney } from "../../utils/format";

export default function AdminBookings() {
  const { data, loading, error, reload } = useAsync(() => adminApi.overview(), []);
  if (loading && !data) return <Loading />;
  if (error || !data) return <ErrorState message={error ?? "No data"} onRetry={reload} />;
  return (
    <>
      <h2 className="mb-6 font-display text-3xl">Latest bookings</h2>
      <div className="panel overflow-x-auto !p-0">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead className="border-b border-paper/10 text-xs uppercase tracking-wider text-paper/50"><tr>{["Booking", "Customer", "Event", "Tickets", "Total", "Status"].map((h) => <th key={h} className="px-5 py-4 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {data.recentBookings.map((b) => (
              <tr key={b._id} className="border-b border-paper/5 last:border-0">
                <td className="px-5 py-4 text-xs tracking-wider text-paper/60">{b._id.slice(-8).toUpperCase()}<br />{formatDate(b.bookedAt)}</td>
                <td className="max-w-[12rem] px-5 py-4"><p className="truncate">{b.user?.name ?? "Deleted user"}</p><p className="truncate text-xs text-paper/50">{b.user?.email}</p></td>
                <td className="max-w-[14rem] truncate px-5 py-4">{b.event?.name ?? "Event removed"}</td>
                <td className="tabular px-5 py-4">{b.tickets}</td>
                <td className="tabular px-5 py-4">{formatMoney(b.totalPrice)}</td>
                <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs ${b.status === "confirmed" ? "bg-gold/15 text-gold" : "bg-paper/10 text-paper/60"}`}>{b.status}</span></td>
              </tr>
            ))}
            {data.recentBookings.length === 0 && <tr><td colSpan={6} className="px-5 py-10 text-center text-paper/60">No bookings yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
