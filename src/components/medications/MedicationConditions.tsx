// src/components/medications/MedicationConditions.tsx
import ConditionRow from "./ConditionRow.tsx";
import NewConditionRow from "./NewConditionRow.tsx";
import { AddButton } from "../ui/Buttons.tsx";
import {
  conditionDraftOf,
  isConditionDeleted,
} from "../../lib/medDraft.ts";
import type { MedDraftActions } from "../../hooks/useMedDrafts.ts";
import type { DraftsState } from "../../types/drafts.ts";
import type { MedicationView } from "../../types/view.ts";

type Props = {
  medication: MedicationView;
  drafts: DraftsState;
  actions: MedDraftActions;
  isEditing: boolean;
};

/** Условия препарата: сохранённые, новые черновики и кнопка добавления. */
export default function MedicationConditions({
  medication,
  drafts,
  actions,
  isEditing,
}: Props) {
  const medId = medication.id;

  return (
    <>
      <div className="mt-2 space-y-2">
        {medication.conditions.map((condition) => (
          <ConditionRow
            key={condition.linkId}
            condition={condition}
            deleted={isConditionDeleted(drafts, medId, condition.linkId)}
            draft={conditionDraftOf(drafts, medId, condition)}
            isEditing={isEditing}
            onChange={(patch) =>
              actions.updateCondition(medId, condition.linkId, patch)
            }
            onToggleDelete={() =>
              actions.toggleConditionDeletion(medId, condition.linkId)
            }
          />
        ))}
      </div>

      {(drafts.newConditions[medId] ?? []).map((draft) => (
        <NewConditionRow
          key={draft.tempId}
          draft={draft}
          onChange={(patch) => actions.updateNewCondition(medId, draft.tempId, patch)}
          onRemove={() => actions.removeNewCondition(medId, draft.tempId)}
        />
      ))}

      {isEditing && (
        <div className="mt-2">
          <AddButton onClick={() => actions.addCondition(medId)} size="sm">
            + Добавить условие
          </AddButton>
        </div>
      )}
    </>
  );
}