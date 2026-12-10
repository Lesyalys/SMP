// src/components/recipes/NarcoticFormPatient.tsx
import NarcoticField, { Underline } from "./NarcoticField.tsx";
import { DASH } from "./types.ts";

type Props = {
  patientName?: string;
  patientAge?: string;
  doctorName?: string;
};

/** Блок бланка о пациенте и враче. */
export default function NarcoticFormPatient({
  patientName = DASH,
  patientAge = DASH,
  doctorName = DASH,
}: Props) {
  return (
    <>
      <NarcoticField label="Ф.И.О. больного" value={patientName} />

      <div className="narcotic-form__row narcotic-form__row--split">
        <div className="narcotic-form__inline">
          <span className="narcotic-form__label">Возраст</span>
          <Underline>{patientAge}</Underline>
        </div>
        <div className="narcotic-form__inline">
          <span className="narcotic-form__label">Ф.И.О. врача</span>
          <Underline>{doctorName}</Underline>
        </div>
      </div>
    </>
  );
}