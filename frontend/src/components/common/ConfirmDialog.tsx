import Modal from "./Modal";

interface Props { open: boolean; title: string; message: string; confirmLabel: string; busy?: boolean; onConfirm: () => void; onCancel: () => void }

export default function ConfirmDialog({ open, title, message, confirmLabel, busy, onConfirm, onCancel }: Props) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <p className="text-paper/70">{message}</p>
      <div className="mt-8 flex flex-wrap justify-end gap-3">
        <button className="btn btn-ghost" onClick={onCancel} disabled={busy}>Keep it</button>
        <button className="btn btn-rose" onClick={onConfirm} disabled={busy}>{busy ? "Working…" : confirmLabel}</button>
      </div>
    </Modal>
  );
}
