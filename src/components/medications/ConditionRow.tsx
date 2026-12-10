// src/components/medications/ConditionRow.tsx
import ConditionFields from "./ConditionFields.tsx";
import ConditionSummary from "./ConditionSummary.tsx";
import { DeleteToggleButton } from "../ui/Buttons.tsx";
import type { ConditionDraft } from "../../types/drafts.ts";
import type { MedicationConditionView } from "../../types/view.ts";

type Props = {
  condition: MedicationConditionView;
  draft: ConditionDraft;
  deleted: boolean;
  isEditing: boolean;
  onChange: (patch: Partial<ConditionDraft>) => void;
  onToggleDelete: () => void;
};

/** Карточка условия назначения препарата. */
export default function ConditionRow({
  condition,
  draft,
  deleted,
  isEditing,
  onChange,
  onToggleDelete,
}: Props) {
  return (
    <div
      className={`rounded-lg border bg-white px-3 py-2 ${
        deleted ? "border-red-200 opacity-60" : "border-slate-200"
      }`}
    >
      <div className="flex items-center justify-between">
        <p className="text-[11.5px] font-bold text-slate-500">
          Условие #{condition.linkId}
        </p>
        {isEditing && (
          <DeleteToggleButton
            deleted={deleted}
            label="Удалить условие"
            onClick={onToggleDelete}
          />
        )}
      </div>

      {isEditing && !deleted ? (
        <div className="mt-2">
          <ConditionFields draft={draft} onChange={onChange} />
        </div>
      ) : (
        <ConditionSummary condition={condition} />
      )}
    </div>
  );
}
