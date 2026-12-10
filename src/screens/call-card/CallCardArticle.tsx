// src/screens/call-card/CallCardArticle.tsx
import CallCardDiagnosis from "./CallCardDiagnosis.tsx";
import CallCardTemplateSection from "./CallCardTemplateSection.tsx";
import CallCardMedicationsSection from "./CallCardMedicationsSection.tsx";
import CallCardTacticsSection from "./CallCardTacticsSection.tsx";
import CallCardRecipesSection from "./CallCardRecipesSection.tsx";
import type { useCallCardEditor } from "../../hooks/useCallCardEditor.ts";
import type { MedicationEditTarget } from "../../types/db.ts";

type Props = {
  editor: ReturnType<typeof useCallCardEditor>;
  onEditMedication: (target: MedicationEditTarget) => void;
  onPickerOpen: () => void;
  onPickerClose: () => void;
};

/** Карта выбранного диагноза: код, общие поля, лекарства, тактика, рецепты. */
export default function CallCardArticle({
  editor,
  onEditMedication,
  onPickerOpen,
  onPickerClose,
}: Props) {
  const { card } = editor;
  if (!card.selected) return null;

  return (
    <article className="call-card__card">
      <CallCardDiagnosis
        code={card.selected.MKB_CODE}
        name={card.selected.MKB_NAME}
        onChangeDiagnosis={card.clear}
      />

      <CallCardTemplateSection
        draft={editor.templateDraft}
        fields={editor.fields}
        isEditing={editor.isEditing}
        loading={card.loading}
        notice={editor.notice}
        onDraftChange={editor.patchTemplate}
      />

      <CallCardMedicationsSection
        actions={editor.medDrafts.actions}
        drafts={editor.medDrafts.drafts}
        isEditing={editor.isEditing}
        medications={card.medications}
        picker={{
          open: editor.pickerOpen,
          onOpen: onPickerOpen,
          onClose: onPickerClose,
          onPick: editor.pickMedication,
          onCreateNew: editor.createBlankMedication,
        }}
        saving={editor.saving}
        onCancel={editor.cancelEditing}
        onEditMedication={onEditMedication}
        onSave={() => void editor.save()}
        onStartEditing={editor.startEditing}
      />

      <CallCardTacticsSection
        actions={editor.tacticDrafts.actions}
        drafts={editor.tacticDrafts.drafts}
        isEditing={editor.isEditing}
        tactics={card.tactics}
      />

      <CallCardRecipesSection
        medications={card.medications}
        mkbCode={card.selected.MKB_CODE}
        mkbName={card.selected.MKB_NAME}
      />
    </article>
  );
}
