// src/components/recipes/NarcoticField.tsx
import type { ReactNode } from "react";

/** Значение с подчёркиванием (как в бумажном бланке). */
export function Underline({ children }: { children: ReactNode }) {
  return <span className="narcotic-form__underline">{children}</span>;
}

type FieldProps = {
  label: string;
  value: string;
  multiline?: boolean;
};

/** Поле бланка: подпись + значение. */
export default function NarcoticField({
  label,
  value,
  multiline,
}: FieldProps) {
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