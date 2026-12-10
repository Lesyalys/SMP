// src/components/medications/MedicationEditorModal.tsx
import Modal from "../ui/Modal.tsx";
import ModalFooter from "../ui/ModalFooter.tsx";
import LabeledField from "../ui/LabeledField.tsx";
import { useMedicationEditor } from "../../hooks/useMedicationEditor.ts";
import type { MedicationEditTarget } from "../../types/db.ts";

type Props = {
  target: MedicationEditTarget | null;
  onClose: () => void;
  onSaved: () => void;
};

/** Правка карточки препарата (ATX_AMBULANCE). */
export default function MedicationEditorModal({
  target,
  onClose,
  onSaved,
}: Props) {
  const editor = useMedicationEditor(target);

  const handleSave = async () => {
    if (await editor.save()) {
      onSaved();
      onClose();
    }
  };

  return (
    <Modal
      onClose={onClose}
      open={target != null}
      title="Редактирование препарата"
      footer={
        <ModalFooter
          busy={editor.saving}
          busyLabel="Сохранение…"
          onCancel={onClose}
          onConfirm={() => void handleSave()}
        />
      }
    >
      <div className="space-y-3">
        <LabeledField
          label="Название"
          onChange={(value) => editor.patchForm({ NAME: value })}
          required
          value={editor.form.NAME}
        />
        <LabeledField
          hint="амп., таб., мл"
          label="Единица"
          onChange={(value) => editor.patchForm({ UNIT: value })}
          value={editor.form.UNIT}
        />
        <LabeledField
          label="Состав / концентрация"
          onChange={(value) => editor.patchForm({ CONTENT: value })}
          value={editor.form.CONTENT}
        />
        <LabeledField
          label="Рецепт (общий для всех применений)"
          multiline
          onChange={(value) => editor.patchForm({ RECIPE: value })}
          placeholder="Например: Sol. Morphini hydrochloridi 1% - 1 ml"
          serif
          value={editor.form.RECIPE}
        />
        {editor.error && (
          <p className="text-[12px] text-red-600">{editor.error}</p>
        )}
      </div>
    </Modal>
  );
}