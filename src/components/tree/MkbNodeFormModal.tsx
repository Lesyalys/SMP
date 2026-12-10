// src/components/tree/MkbNodeFormModal.tsx
import Modal from "../ui/Modal.tsx";
import ModalFooter from "../ui/ModalFooter.tsx";
import LabeledField from "../ui/LabeledField.tsx";
import type { Icd10Item } from "../../types/db.ts";
import type { Icd10NodeForm } from "../../types/drafts.ts";

type Props = {
  open: boolean;
  title: string;
  /** Родительский узел (для создания) — null для корневого. */
  parent: Icd10Item | null;
  form: Icd10NodeForm;
  onFormChange: (patch: Partial<Icd10NodeForm>) => void;
  error?: string | null;
  busy: boolean;
  onClose: () => void;
  onSubmit: () => void;
};

/** Модальное окно создания/редактирования узла дерева МКБ-10. */
export default function MkbNodeFormModal({
  open,
  title,
  parent,
  form,
  onFormChange,
  error,
  busy,
  onClose,
  onSubmit,
}: Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <ModalFooter
          busy={busy}
          busyLabel="Сохранение…"
          onCancel={onClose}
          onConfirm={onSubmit}
        />
      }
    >
      <div className="space-y-3">
        {parent && (
          <p className="text-xs text-slate-500">
            Родитель: <span className="text-slate-700">{parent.MKB_CODE}</span>{" "}
            {parent.MKB_NAME}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">
          <LabeledField
            label="Код МКБ-10"
            onChange={(value) => onFormChange({ MKB_CODE: value })}
            placeholder="I10"
            required
            value={form.MKB_CODE}
          />
          <LabeledField
            label="Код записи"
            onChange={(value) => onFormChange({ REC_CODE: value })}
            placeholder="10.01"
            value={form.REC_CODE}
          />
        </div>

        <LabeledField
          label="Название"
          onChange={(value) => onFormChange({ MKB_NAME: value })}
          placeholder="Эссенциальная гипертензия"
          required
          value={form.MKB_NAME}
        />

        {error && <p className="text-[12px] text-rose-600">{error}</p>}
      </div>
    </Modal>
  );
}
