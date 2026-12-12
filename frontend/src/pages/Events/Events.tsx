import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import EventCard from "../../components/events/EventCard";
import EventFiltersBar from "../../components/events/EventFilters";
import { EmptyState, ErrorState, Loading } from "../../components/common/PageState";
import { useAsync } from "../../hooks/useAsync";
import { eventsApi } from "../../services/api";
import { Category, CATEGORIES, EventFilters } from "../../types";

export default function Events() {
  const [params] = useSearchParams();
  const cat = params.get("category") as Category | null;
  const [filters, setFilters] = useState<EventFilters>({ q: params.get("q") ?? "", category: cat && CATEGORIES.includes(cat) ? cat : "" });
  const [debounced, setDebounced] = useState(filters);

  useEffect(() => { const t = setTimeout(() => setDebounced(filters), 300); return () => clearTimeout(t); }, [filters]);

  const { data, loading, error, reload } = useAsync(() => {
    // dates are sent as ISO so the API can range-filter them; "to" covers the whole day
    const f = { ...debounced, from: debounced.from ? new Date(debounced.from).toISOString() : "", to: debounced.to ? new Date(`${debounced.to}T23:59:59`).toISOString() : "" };
    return eventsApi.list(f);
  }, [debounced]);

  return (
    <div className="py-12">
      <h1 className="font-display text-5xl sm:text-6xl">Find your night</h1>
      <p className="mt-3 max-w-xl text-paper/60">Every upcoming event, soonest first. Filter by what you feel like and what you want to spend.</p>
      <div className="mt-8"><EventFiltersBar value={filters} onChange={setFilters} /></div>
      <div className="mt-10">
        {loading && !data ? <Loading label="Finding events" /> : error ? <ErrorState message={error} onRetry={reload} /> :
          data && data.length === 0 ? <EmptyState title="Nothing matches yet">Try clearing a filter or widening the date range.</EmptyState> : (
            <>
              <p className="mb-5 text-sm text-paper/50" aria-live="polite">{data?.length} event{data?.length === 1 ? "" : "s"}</p>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{data?.map((e) => <EventCard key={e._id} event={e} />)}</div>
            </>
          )}
      </div>
    </div>
  );
}
