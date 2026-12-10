// src/components/medications/MedicationCard.tsx
import MedicationConditions from "./MedicationConditions.tsx";
import MedicationHeader from "./MedicationHeader.tsx";
import { isMedicationDeleted } from "../../lib/medDraft.ts";
import type { MedDraftActions } from "../../hooks/useMedDrafts.ts";
import type { DraftsState } from "../../types/drafts.ts";
import type { MedicationEditTarget } from "../../types/db.ts";
import type { MedicationView } from "../../types/view.ts";

type Props = {
  medication: MedicationView;
  drafts: DraftsState;
  actions: MedDraftActions;
  isEditing: boolean;
  onEditMedication: (target: MedicationEditTarget) => void;
};

/** Карточка препарата карты вызова с условиями назначения. */
export default function MedicationCard({
  medication,
  drafts,
  actions,
  isEditing,
  onEditMedication,
}: Props) {
  const deleted = isMedicationDeleted(drafts, medication.id);

  return (
    <div
      className={`rounded-xl border bg-[#f7f9fa] px-4 py-3 ${
        deleted ? "border-red-200 opacity-60" : "border-slate-100"
      }`}
    >
      <MedicationHeader
        deleted={deleted}
        isEditing={isEditing}
        medication={medication}
        onEditMedication={onEditMedication}
        onToggleDelete={() => actions.toggleMedicationDeletion(medication.id)}
      />

      {medication.recipe && (
        <p className="mt-1 whitespace-pre-wrap font-serif text-[12px] italic text-slate-600">
          {medication.recipe}
        </p>
      )}

      {!deleted && (
        <MedicationConditions
          actions={actions}
          drafts={drafts}
          isEditing={isEditing}
          medication={medication}
        />
      )}
    </div>
  );
}