// src/components/fields/MedicalField.tsx
import type { ReactNode } from "react";
import { useCopyToClipboard } from "../../hooks/useCopyToClipboard.ts";

type Props = {
  label: string;
  children: ReactNode;
};

/** Поле карты в режиме просмотра с кнопкой копирования текста. */
export default function MedicalField({ label, children }: Props) {
  const text =
    typeof children === "string" || typeof children === "number"
      ? String(children)
      : "";
  const { copied, copy } = useCopyToClipboard(text);

  return (
    <div className="medical-field">
      <div className="medical-field__header">
        <div className="medical-field__label">{label}</div>
        {text && (
          <button
            type="button"
            className="medical-field__copy"
            onClick={copy}
            title="Скопировать"
          >
            {copied ? "✓ Скопировано" : "Копировать"}
          </button>
        )}
      </div>
      <div className="medical-field__value">{children}</div>
    </div>
  );
}