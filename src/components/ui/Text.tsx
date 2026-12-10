// src/components/ui/Text.tsx
import type { ReactNode } from "react";
import { EMPTY } from "../../lib/constants.ts";

/** Строка-заглушка «—» для пустых значений. */
export function EmptyText({ text = EMPTY }: { text?: string }) {
  return <p className="text-[13px] text-slate-400">{text}</p>;
}

/** Строка загрузки. */
export function LoadingText({ text = "Загрузка…" }: { text?: string }) {
  return <p className="call-card__list-loading">{text}</p>;
}

/** Пустой результат поиска. */
export function EmptySearchResult({
  title = "Ничего не найдено",
  text = "Проверьте код или наименование диагноза",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <div className="call-card__empty">
      <p className="call-card__empty-title">{title}</p>
      <p className="call-card__empty-text">{text}</p>
    </div>
  );
}

/** Блок с подписью и значением (используется в бланках). */
export function LabeledValue({
  label,
  value,
  multiline = false,
}: {
  label: string;
  value: ReactNode;
  multiline?: boolean;
}) {
  return (
    <div className="narcotic-form__field">
      <div className="narcotic-form__label">{label}</div>
      <div
        className={`narcotic-form__value${
          multiline ? " narcotic-form__value--multiline" : ""
        }`}
      >
        {value}
      </div>
    </div>
  );
}