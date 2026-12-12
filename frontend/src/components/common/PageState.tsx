import { Loader2 } from "lucide-react";
import { ReactNode } from "react";

export const Loading = ({ label = "Loading" }: { label?: string }) => (
  <div className="flex items-center justify-center gap-3 py-24 text-paper/60" role="status"><Loader2 className="animate-spin" size={20} />{label}…</div>
);
export const ErrorState = ({ message, onRetry }: { message: string; onRetry?: () => void }) => (
  <div className="panel mx-auto max-w-lg text-center" role="alert">
    <p className="font-display text-2xl">We couldn’t load this</p>
    <p className="mt-2 text-sm text-paper/60">{message}</p>
    {onRetry && <button className="btn btn-ghost mt-6" onClick={onRetry}>Try again</button>}
  </div>
);
export const EmptyState = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="panel mx-auto max-w-lg text-center"><p className="font-display text-2xl">{title}</p><div className="mt-2 text-sm text-paper/60">{children}</div></div>
);
