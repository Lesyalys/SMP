// src/screens/call-card/CallCardTemplateSection.tsx
import CardSection from "../../components/ui/CardSection.tsx";
import TemplateFieldsEditor from "../../components/templates/TemplateFieldsEditor.tsx";
import TemplateFieldsView from "../../components/templates/TemplateFieldsView.tsx";
import { LoadingText } from "../../components/ui/Text.tsx";
import type { TemplateDraft, TemplateFields } from "../../types/drafts.ts";

type Props = {
  isEditing: boolean;
  loading: boolean;
  notice: string | null;
  fields: TemplateFields;
  draft: TemplateDraft;
  onDraftChange: (patch: Partial<TemplateDraft>) => void;
};

/** Секция «Общие поля» карты вызова. */
export default function CallCardTemplateSection({
  isEditing,
  loading,
  notice,
  fields,
  draft,
  onDraftChange,
}: Props) {
  return (
    <CardSection compact icon="📋" title="Общие поля">
      {loading ? (
        <LoadingText text="Загрузка шаблона…" />
      ) : isEditing ? (
        <TemplateFieldsEditor draft={draft} onChange={onDraftChange} />
      ) : (
        <>
          <TemplateFieldsView fields={fields} />
          {notice && <p className="call-card__notice">{notice}</p>}
        </>
      )}
    </CardSection>
  );
}