// src/components/recipes/NarcoticFormSubstance.tsx
import NarcoticField, { Underline } from "./NarcoticField.tsx";
import { DASH } from "./types.ts";

type Props = {
  /** Текст рецепта — используется как наименование вещества. */
  substance: string;
  /** Количество ампул/таблеток. */
  amount: string;
  diagnosis: string;
  amountWords?: string | null;
  doctorSignature?: string;
};

/** Блок бланка: вещество, количество, диагноз, подпись. */
export default function NarcoticFormSubstance({
  substance,
  amount,
  diagnosis,
  amountWords,
  doctorSignature = DASH,
}: Props) {
  return (
    <>
      <NarcoticField
        label="Наименование наркотического, психотропного, сильнодействующего вещества"
        multiline
        value={substance}
      />
      <NarcoticField label="Количество ампул (таблеток)" value={amount} />
      <NarcoticField label="Диагноз больного" multiline value={diagnosis} />

      <div className="narcotic-form__row narcotic-form__row--split">
        <div className="narcotic-form__inline">
          <span className="narcotic-form__label">Получил</span>
          <Underline>{amountWords ?? DASH}</Underline>
        </div>
        <div className="narcotic-form__hint">количество прописью</div>
      </div>

      <NarcoticField label="Наименование вещества" multiline value={substance} />
      <NarcoticField label="Ф.И.О., подпись врача" value={doctorSignature} />
    </>
  );
}