import { useState } from "react";
import { Link } from "react-router-dom";
import BookingTicket from "../../components/bookings/BookingTicket";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { EmptyState, ErrorState, Loading } from "../../components/common/PageState";
import { useToast } from "../../context/ToastContext";
import { useAsync } from "../../hooks/useAsync";
import { bookingsApi, errorMessage } from "../../services/api";
import { Booking } from "../../types";

export default function MyBookings() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(() => bookingsApi.mine(), []);
  const [target, setTarget] = useState<Booking | null>(null);
  const [busy, setBusy] = useState(false);

  const cancel = async () => {
    if (!target) return;
    setBusy(true);
    try {
      await bookingsApi.cancel(target._id);
      toast("Booking cancelled. Your seats were released.");
      setTarget(null);
      await reload();
    } catch (e) { toast(errorMessage(e), "error"); setTarget(null); await reload(); }
    finally { setBusy(false); }
  };

  return (
    <div className="py-12">
      <h1 className="font-display text-5xl sm:text-6xl">Your tickets</h1>
      <div className="mt-10">
        {loading && !data ? <Loading label="Loading your bookings" /> : error ? <ErrorState message={error} onRetry={reload} /> :
          data && data.length === 0 ? <EmptyState title="No bookings yet"><Link className="text-gold hover:underline" to="/events">Find your first event</Link></EmptyState> : (
            <div className="grid gap-6">{data?.map((b) => <BookingTicket key={b._id} booking={b} onCancel={setTarget} />)}</div>
          )}
      </div>
      <ConfirmDialog open={!!target} busy={busy} title="Cancel this booking?" confirmLabel="Cancel booking"
        message={`${target?.tickets ?? 0} ticket(s) for ${target?.event?.name ?? "this event"} will be cancelled and the seats released.`}
        onConfirm={cancel} onCancel={() => setTarget(null)} />
    </div>
  );
}
