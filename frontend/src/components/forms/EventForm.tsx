import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CATEGORIES, EventItem } from "../../types";
import { toLocalInput } from "../../utils/format";

const num = (msg: string) => ({ invalid_type_error: msg, required_error: msg });
export const eventSchema = z.object({
  eventCode: z.string().trim().min(3, "At least 3 characters").max(20).regex(/^[A-Za-z0-9-]+$/, "Letters, numbers and dashes only"),
  name: z.string().trim().min(3, "At least 3 characters"),
  venue: z.string().trim().min(2, "Venue is required"),
  category: z.enum(CATEGORIES),
  description: z.string().trim().min(10, "Write at least 10 characters"),
  date: z.string().min(1, "Pick a date and time"),
  ticketPrice: z.number(num("Enter a price")).min(0, "Price cannot be negative"),
  totalSeats: z.number(num("Enter the seat count")).int("Whole seats only").min(1, "At least 1 seat"),
});
export type EventFormValues = z.infer<typeof eventSchema>;

/** Defined outside the form so inputs keep focus between renders. */
function Field({ label, htmlFor, error, children }: { label: string; htmlFor: string; error?: string; children: React.ReactNode }) {
  return (<div><label className="label" htmlFor={htmlFor}>{label}</label>{children}<p className="field-error" role="alert">{error}</p></div>);
}

interface Props { initial?: EventItem; busy?: boolean; onSubmit: (v: EventFormValues) => void; onCancel: () => void }

export default function EventForm({ initial, busy, onSubmit, onCancel }: Props) {
  const { register, handleSubmit, formState: { errors } } = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: initial
      ? { ...initial, date: toLocalInput(initial.date) }
      : { category: "Concert", eventCode: "", name: "", venue: "", description: "", date: "" },
  });
  const F = (name: keyof EventFormValues, label: string, input: React.ReactNode) => (
    <Field label={label} htmlFor={name} error={errors[name]?.message}>{input}</Field>
  );
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-x-4 sm:grid-cols-2">
      {F("name", "Event name", <input id="name" className="input" {...register("name")} />)}
      {F("eventCode", "Event code", <input id="eventCode" className="input uppercase" {...register("eventCode")} />)}
      {F("venue", "Venue", <input id="venue" className="input" {...register("venue")} />)}
      {F("category", "Category", 
        <select id="category" className="input" {...register("category")}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
      )}
      {F("date", "Date and time", <input id="date" type="datetime-local" className="input" {...register("date")} />)}
      {F("ticketPrice", "Ticket price (₹)", <input id="ticketPrice" type="number" step="any" className="input" {...register("ticketPrice", { valueAsNumber: true })} />)}
      {F("totalSeats", "Total seats", <input id="totalSeats" type="number" className="input" {...register("totalSeats", { valueAsNumber: true })} />)}
      <div className="sm:col-span-2">{F("description", "Description", <textarea id="description" rows={3} className="input" {...register("description")} />)}</div>
      <div className="mt-2 flex justify-end gap-3 sm:col-span-2">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-gold" disabled={busy}>{busy ? "Saving…" : initial ? "Save changes" : "Create event"}</button>
      </div>
    </form>
  );
}
