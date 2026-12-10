// src/screens/call-card/CallCardMedicationsSection.tsx
import CardSection from "../../components/ui/CardSection.tsx";
import SectionActions from "../../components/ui/SectionActions.tsx";
import MedicationsList from "../../components/medications/MedicationsList.tsx";
import MedicationsEditor from "../../components/medications/MedicationsEditor.tsx";
import AddMedicationPicker from "../../components/medications/AddMedicationPicker.tsx";
import { linkedMedicationIds } from "../../lib/medDraft.ts";
import type { MedDraftActions } from "../../hooks/useMedDrafts.ts";
import type { DraftsState } from "../../types/drafts.ts";
import type { AtxNode, MedicationEditTarget } from "../../types/db.ts";
import type { MedicationView } from "../../types/view.ts";

type PickerState = {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onPick: (med: AtxNode) => void;
  onCreateNew: () => void;
};

type Props = {
  medications: MedicationView[];
  isEditing: boolean;
  saving: boolean;
  drafts: DraftsState;
  actions: MedDraftActions;
  picker: PickerState;
  onStartEditing: () => void;
  onSave: () => void;
  onCancel: () => void;
  onEditMedication: (target: MedicationEditTarget) => void;
};

/** Секция «Лекарства»: просмотр или редактор с подбором препаратов. */
export default function CallCardMedicationsSection({
  medications,
  isEditing,
  saving,
  drafts,
  actions,
  picker,
  onStartEditing,
  onSave,
  onCancel,
  onEditMedication,
}: Props) {
  const actionsBar = isEditing ? (
    <SectionActions
      isEditing
      onCancel={onCancel}
      onSave={onSave}
      saving={saving}
    />
  ) : (
    <SectionActions isEditing={false} onStartEditing={onStartEditing} />
  );

  return (
    <CardSection
      actions={actionsBar}
      icon="⚕️"
      subtitle={
        isEditing
          ? "Добавляйте и правьте препараты и условия назначения"
          : "Рекомендованные препараты"
      }
      title="Лекарства"
    >
      {isEditing ? (
        <>
          <MedicationsEditor
            actions={actions}
            drafts={drafts}
            isEditing
            items={medications}
            onEditMedication={onEditMedication}
            onRequestPicker={picker.onOpen}
          />
          <AddMedicationPicker
            alreadyLinkedIds={linkedMedicationIds(medications, drafts)}
            onClose={picker.onClose}
            onCreateNew={picker.onCreateNew}
            onPick={picker.onPick}
            open={picker.open}
          />
        </>
      ) : (
        <MedicationsList items={medications} />
      )}
    </CardSection>
  );
}
