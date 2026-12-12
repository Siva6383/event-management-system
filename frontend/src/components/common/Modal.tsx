import { X } from "lucide-react";
import { ReactNode, useEffect, useRef } from "react";

/** Accessible modal on the native <dialog> element (focus trap + Esc for free). */
export default function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal?.();
    if (!open && d.open) d.close?.();
  }, [open]);
  if (!open) return null;
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-label={title}
      className="m-auto w-[min(94vw,40rem)] max-h-[90vh] overflow-y-auto rounded-3xl border border-paper/15 bg-plum2 p-0 text-paper backdrop:bg-black/70 backdrop:backdrop-blur-sm">
      <div className="p-6 sm:p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <h2 className="font-display text-3xl">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 text-paper/60 hover:text-gold"><X size={20} /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
