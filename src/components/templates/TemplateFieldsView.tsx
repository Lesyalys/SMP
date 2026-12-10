// src/components/templates/TemplateFieldsView.tsx
import MedicalField from "../fields/MedicalField.tsx";
import { TEMPLATE_FIELDS } from "../../lib/templateDraft.ts";
import type { TemplateFields } from "../../types/drafts.ts";

const DASH = "—";

/** Общие поля карты в режиме просмотра. */
export default function TemplateFieldsView({
  fields,
}: {
  fields: TemplateFields;
}) {
  return (
    <>
      {TEMPLATE_FIELDS.map((field) => (
        <MedicalField key={field.draftKey} label={field.label}>
          {fields[field.viewKey] || DASH}
        </MedicalField>
      ))}
    </>
  );
}