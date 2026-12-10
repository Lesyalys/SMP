// src/components/medications/MedicationHeader.tsx
import { DeleteToggleButton } from "../ui/Buttons.tsx";
import { EDIT_BTN } from "../ui/styles.ts";
import { editTargetFromView } from "../../lib/medicationForm.ts";
import type { MedicationEditTarget } from "../../types/db.ts";
import type { MedicationView } from "../../types/view.ts";

type Props = {
  medication: MedicationView;
  deleted: boolean;
  isEditing: boolean;
  onEditMedication: (target: MedicationEditTarget) => void;
  onToggleDelete: () => void;
};

/** Шапка карточки препарата: название, АТХ-код, единица, действия. */
export default function MedicationHeader({
  medication,
  deleted,
  isEditing,
  onEditMedication,
  onToggleDelete,
}: Props) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
      <p className="text-[14px] font-bold text-[#173653]">
        {medication.name ?? "—"}
      </p>
      <div className="flex items-center gap-2">
        {medication.atcCode && (
          <span className="rounded-md bg-[#e8eff5] px-2 py-0.5 text-[11px] font-bold text-[#173653]">
            {medication.atcCode}
          </span>
        )}
        {medication.unit && (
          <span className="text-[11px] text-slate-500">{medication.unit}</span>
        )}
        {isEditing && !deleted && (
          <button
            className={EDIT_BTN}
            onClick={() => onEditMedication(editTargetFromView(medication))}
            type="button"
          >
            Редактировать
          </button>
        )}
        {isEditing && (
          <DeleteToggleButton deleted={deleted} onClick={onToggleDelete} />
        )}
      </div>
    </div>
  );
}
