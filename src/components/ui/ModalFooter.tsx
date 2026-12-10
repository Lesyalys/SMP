// src/components/ui/ModalFooter.tsx
type Props = {
  onCancel: () => void;
  onConfirm: () => void;
  confirmLabel?: string;
  busy?: boolean;
  busyLabel?: string;
};

/** Кнопки «Отмена / Сохранить» в подвале модалки. */
export default function ModalFooter({
  onCancel,
  onConfirm,
  confirmLabel = "Сохранить",
  busy = false,
  busyLabel = "Сохранение…",
}: Props) {
  return (
    <div className="mt-5 flex justify-end gap-2">
      <button
        type="button"
        onClick={onCancel}
        disabled={busy}
        className="rounded-lg bg-slate-100 px-4 py-2 text-[13px] font-bold text-slate-600 hover:bg-slate-200 disabled:opacity-60"
      >
        Отмена
      </button>
      <button
        type="button"
        onClick={onConfirm}
        disabled={busy}
        className="rounded-lg bg-[#173653] px-4 py-2 text-[13px] font-bold text-white hover:bg-[#214564] disabled:opacity-60"
      >
        {busy ? busyLabel : confirmLabel}
      </button>
    </div>
  );
}