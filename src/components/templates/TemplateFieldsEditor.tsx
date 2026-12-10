// src/components/templates/TemplateFieldsEditor.tsx
import EditableField from "../fields/EditableField.tsx";
import { TEMPLATE_FIELDS } from "../../lib/templateDraft.ts";
import type { TemplateDraft } from "../../types/drafts.ts";

type Props = {
  draft: TemplateDraft;
  onChange: (patch: Partial<TemplateDraft>) => void;
  disabled?: boolean;
};

/** Общие поля карты в режиме редактирования. */
export default function TemplateFieldsEditor({
  draft,
  onChange,
  disabled,
}: Props) {
  return (
    <>
      {TEMPLATE_FIELDS.map((field) => (
        <EditableField
          disabled={disabled}
          key={field.draftKey}
          label={field.label}
          onChange={(value) => onChange({ [field.draftKey]: value })}
          value={draft[field.draftKey]}
        />
      ))}
    </>
  );
}
