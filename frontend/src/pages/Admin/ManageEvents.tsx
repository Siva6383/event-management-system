import { Pencil, Plus, PlusCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Modal from "../../components/common/Modal";
import { ErrorState, Loading } from "../../components/common/PageState";
import EventForm, { EventFormValues } from "../../components/forms/EventForm";
import { useToast } from "../../context/ToastContext";
import { useAsync } from "../../hooks/useAsync";
import { errorMessage, eventsApi } from "../../services/api";
import { EventItem } from "../../types";
import { formatDate, formatPrice } from "../../utils/format";

type Mode = { kind: "create" } | { kind: "edit"; event: EventItem } | { kind: "delete"; event: EventItem } | { kind: "seats"; event: EventItem } | null;

export default function ManageEvents() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(() => eventsApi.list({}, false), []); // include past events
  const [mode, setMode] = useState<Mode>(null);
  const [busy, setBusy] = useState(false);
  const [seats, setSeats] = useState("10");

  const run = async (action: () => Promise<unknown>, success: string) => {
    setBusy(true);
    try { await action(); toast(success); setMode(null); await reload(); }
    catch (e) { toast(errorMessage(e), "error"); }
    finally { setBusy(false); }
  };
  const payload = (v: EventFormValues) => ({ ...v, eventCode: v.eventCode.toUpperCase(), date: new Date(v.date).toISOString() });

  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="font-display text-3xl">All events</h2>
        <button className="btn btn-gold" onClick={() => setMode({ kind: "create" })}><Plus size={16} />New event</button>
      </div>
      {loading && !data ? <Loading /> : error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="panel overflow-x-auto !p-0">
          <table className="w-full min-w-[46rem] text-left text-sm">
            <thead className="border-b border-paper/10 text-xs uppercase tracking-wider text-paper/50"><tr>{["Event", "Date", "Price", "Seats", ""].map((h) => <th key={h} className="px-5 py-4 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {data?.map((e) => (
                <tr key={e._id} className="border-b border-paper/5 last:border-0">
                  <td className="max-w-[16rem] px-5 py-4"><p className="truncate font-medium">{e.name}</p><p className="text-xs text-paper/50">{e.eventCode} · {e.category}</p></td>
                  <td className="px-5 py-4 text-paper/70">{formatDate(e.date)}</td>
                  <td className="tabular px-5 py-4">{formatPrice(e.ticketPrice)}</td>
                  <td className="tabular px-5 py-4">{e.availableSeats} / {e.totalSeats}</td>
                  <td className="px-5 py-4"><div className="flex justify-end gap-1">
                    <button className="rounded-full p-2 hover:text-gold" aria-label={`Add seats to ${e.name}`} onClick={() => { setSeats("10"); setMode({ kind: "seats", event: e }); }}><PlusCircle size={17} /></button>
                    <button className="rounded-full p-2 hover:text-gold" aria-label={`Edit ${e.name}`} onClick={() => setMode({ kind: "edit", event: e })}><Pencil size={17} /></button>
                    <button className="rounded-full p-2 hover:text-rose" aria-label={`Delete ${e.name}`} onClick={() => setMode({ kind: "delete", event: e })}><Trash2 size={17} /></button>
                  </div></td>
                </tr>
              ))}
              {data?.length === 0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-paper/60">No events yet. Create the first one.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={mode?.kind === "create"} onClose={() => setMode(null)} title="Create event">
        <EventForm busy={busy} onCancel={() => setMode(null)} onSubmit={(v) => run(() => eventsApi.create(payload(v)), "Event created.")} />
      </Modal>
      <Modal open={mode?.kind === "edit"} onClose={() => setMode(null)} title="Edit event">
        {mode?.kind === "edit" && <EventForm initial={mode.event} busy={busy} onCancel={() => setMode(null)} onSubmit={(v) => run(() => eventsApi.update(mode.event._id, payload(v)), "Event updated.")} />}
      </Modal>
      <Modal open={mode?.kind === "seats"} onClose={() => setMode(null)} title="Add seats">
        {mode?.kind === "seats" && (
          <form onSubmit={(ev) => { ev.preventDefault(); run(() => eventsApi.addSeats(mode.event._id, Number(seats)), "Seats added."); }}>
            <p className="mb-4 text-paper/60">{mode.event.name} currently has {mode.event.totalSeats} seats.</p>
            <label className="label" htmlFor="seats">Seats to add</label>
            <input id="seats" type="number" min={1} step={1} className="input" value={seats} onChange={(e) => setSeats(e.target.value)} />
            <div className="mt-6 flex justify-end gap-3"><button type="button" className="btn btn-ghost" onClick={() => setMode(null)}>Cancel</button><button className="btn btn-gold" disabled={busy || !(Number(seats) >= 1)}>Add seats</button></div>
          </form>
        )}
      </Modal>
      <ConfirmDialog open={mode?.kind === "delete"} busy={busy} title="Delete this event?" confirmLabel="Delete event"
        message={mode?.kind === "delete" ? `“${mode.event.name}” will be removed permanently. Events with active bookings cannot be deleted.` : ""}
        onConfirm={() => mode?.kind === "delete" && run(() => eventsApi.remove(mode.event._id), "Event deleted.")} onCancel={() => setMode(null)} />
    </>
  );
}
