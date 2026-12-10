// src/components/ui/Buttons.tsx
type ButtonProps = {
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
  title?: string;
  active?: boolean;
};

/** Тёмная основная кнопка (классы из src/index.css). */
export function PrimaryButton({ onClick, children, disabled, title }: ButtonProps) {
  return (
    <button
      type="button"
      className="call-card__btn-edit"
      onClick={onClick}
      disabled={disabled}
      title={title}
    >
      {children}
    </button>
  );
}

/** Кнопка «Удалить / Восстановить» для строк черновика. */
export function DeleteToggleButton({ onClick, deleted, label = "Удалить" }: {
  onClick: () => void;
  deleted: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
        deleted
          ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
          : "bg-red-50 text-red-600 hover:bg-red-100"
      }`}
    >
      {deleted ? "Восстановить" : label}
    </button>
  );
}

/** Пунктирная кнопка «+ Добавить …». */
export function AddButton({ onClick, children, size = "md" }: ButtonProps & {
  size?: "sm" | "md";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-lg border border-dashed border-emerald-400 bg-emerald-50 font-bold text-emerald-700 hover:bg-emerald-100 ${
        size === "sm"
          ? "py-1.5 text-[11.5px]"
          : "py-2 text-[12px]"
      }`}
    >
      {children}
    </button>
  );
}

/** Небольшая иконка-действие в строке дерева. */
export function IconButton({ onClick, title, children, tone = "neutral" }: ButtonProps & {
  tone?: "neutral" | "add" | "edit" | "hide" | "show" | "delete";
}) {
  const tones: Record<string, string> = {
    neutral: "text-slate-600 hover:bg-slate-50",
    add: "text-emerald-700 hover:bg-emerald-50",
    edit: "text-[#356181] hover:bg-slate-50",
    hide: "text-amber-700 hover:bg-amber-50",
    show: "text-sky-700 hover:bg-sky-50",
    delete: "text-rose-700 hover:bg-rose-50",
  };
  return (
    <button
      type="button"
      title={title}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold ${tones[tone]}`}
    >
      {children}
    </button>
  );
}