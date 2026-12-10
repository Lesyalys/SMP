// src/components/medications/MedicationsEditor.tsx
import MedicationCard from "./MedicationCard.tsx";
import NewMedicationCard from "./NewMedicationCard.tsx";
import { AddButton } from "../ui/Buttons.tsx";
import { EmptyText } from "../ui/Text.tsx";
import type { MedDraftActions } from "../../hooks/useMedDrafts.ts";
import type { DraftsState } from "../../types/drafts.ts";
import type { MedicationEditTarget } from "../../types/db.ts";
import type { MedicationView } from "../../types/view.ts";

type Props = {
  items: MedicationView[];
  drafts: DraftsState;
  actions: MedDraftActions;
  isEditing: boolean;
  onEditMedication: (target: MedicationEditTarget) => void;
  /** Открыть подбор препарата из справочника АТХ. */
  onRequestPicker: () => void;
};

/** Редактор препаратов карты: существующие карточки + черновики. */
export default function MedicationsEditor({
  items,
  drafts,
  actions,
  isEditing,
  onEditMedication,
  onRequestPicker,
}: Props) {
  return (
    <div className="space-y-2.5">
      {items.length === 0 && drafts.newMeds.length === 0 && (
        <EmptyText text="Препараты не найдены" />
      )}

      {items.map((medication) => (
        <MedicationCard
          key={medication.id}
          actions={actions}
          drafts={drafts}
          isEditing={isEditing}
          medication={medication}
          onEditMedication={onEditMedication}
        />
      ))}

      {drafts.newMeds.map((draft) => (
        <NewMedicationCard
          key={draft.tempId}
          draft={draft}
          onChange={(patch) => actions.updateNewMedication(draft.tempId, patch)}
          onConditionChange={(patch) =>
            actions.updateNewMedicationCondition(draft.tempId, patch)
          }
          onRemove={() => actions.removeNewMedication(draft.tempId)}
        />
      ))}

      {isEditing && (
        <AddButton onClick={onRequestPicker}>+ Добавить препарат</AddButton>
      )}
    </div>
  );
}