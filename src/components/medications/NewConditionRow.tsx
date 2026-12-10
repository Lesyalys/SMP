// src/components/medications/NewConditionRow.tsx
import ConditionFields from "./ConditionFields.tsx";
import { REMOVE_BTN } from "../ui/styles.ts";
import type { ConditionDraft } from "../../types/drafts.ts";

type Props = {
  draft: ConditionDraft;
  onChange: (patch: Partial<ConditionDraft>) => void;
  onRemove: () => void;
};

/** Черновик нового условия для уже привязанного препарата. */
export default function NewConditionRow({ draft, onChange, onRemove }: Props) {
  return (
    <div className="mt-2 rounded-lg border border-dashed border-emerald-300 bg-emerald-50/40 px-3 py-2">
      <div className="flex items-center justify-between">
        <p className="text-[11.5px] font-bold text-emerald-700">
          Новое условие
        </p>
        <button className={REMOVE_BTN} onClick={onRemove} type="button">
          Убрать
        </button>
      </div>
      <div className="mt-2">
        <ConditionFields
          draft={draft}
          onChange={onChange}
          showPriority={false}
        />
      </div>
    </div>
  );
}