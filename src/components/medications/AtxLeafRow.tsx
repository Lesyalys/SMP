// src/components/medications/AtxLeafRow.tsx
type Props = {
  name: string | null;
  unit?: string | null;
  linked: boolean;
  disabled?: boolean;
  onClick: () => void;
};

/** Строка препарата (лист АТХ) в подборе. */
export default function AtxLeafRow({
  name,
  unit,
  linked,
  disabled,
  onClick,
}: Props) {
  return (
    <button
      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-slate-50 disabled:opacity-50"
      disabled={disabled || linked}
      onClick={onClick}
      type="button"
    >
      <span className="flex-1 text-[13px] font-semibold text-[#173653]">
        {name ?? "—"}
      </span>
      {unit && (
        <span className="shrink-0 text-[11px] text-slate-500">{unit}</span>
      )}
      {linked && (
        <span className="ml-2 shrink-0 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
          Привязан
        </span>
      )}
    </button>
  );
}