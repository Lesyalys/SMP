// src/components/recipes/NarcoticForm.tsx
import NarcoticFormPatient from "./NarcoticFormPatient.tsx";
import NarcoticFormSubstance from "./NarcoticFormSubstance.tsx";
import { Underline } from "./NarcoticField.tsx";
import { DASH, type NarcoticFormValues } from "./types.ts";
import {
  formatDiagnosis,
  parseAmountFromRecipe,
} from "../../lib/recipe.ts";

/** Бланк учёта наркотического/психотропного вещества на бригаде. */
export default function NarcoticForm({
  recipe,
  mkbCode,
  mkbName,
  brigadeNumber = DASH,
  cardNumber = DASH,
  date = DASH,
  patientName,
  patientAge,
  doctorName,
  amountWords,
  doctorSignature,
}: NarcoticFormValues) {
  const substance = recipe?.trim() || DASH;
  const diagnosis = formatDiagnosis(mkbCode, mkbName) || DASH;
  const amount = parseAmountFromRecipe(recipe) ?? DASH;

  return (
    <div className="narcotic-form">
      <h3 className="narcotic-form__title">
        Бланк по использованию наркотического, психотропного (сп. II, III)
        сильнодействующего вещества на бригаде №&nbsp;
        <Underline>{brigadeNumber}</Underline>
      </h3>

      <div className="narcotic-form__row narcotic-form__row--split">
        <div>
          №&nbsp;<Underline>{cardNumber}</Underline>&nbsp;карты
        </div>
        <div>
          «<Underline>{date}</Underline>» 20___ г.
        </div>
      </div>

      <NarcoticFormPatient
        doctorName={doctorName}
        patientAge={patientAge}
        patientName={patientName}
      />

      <NarcoticFormSubstance
        amount={amount}
        amountWords={amountWords}
        diagnosis={diagnosis}
        doctorSignature={doctorSignature}
        substance={substance}
      />
    </div>
  );
}
