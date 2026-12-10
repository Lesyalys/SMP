// src/components/medications/NewMedicationCard.tsx
import ConditionFields from "./ConditionFields.tsx";
import { REMOVE_BTN, TEXT_INPUT } from "../ui/styles.ts";
import type { ConditionDraft } from "../../types/drafts.ts";
import type { NewMedDraft } from "../../types/drafts.ts";

type Props = {
  draft: NewMedDraft;
  onChange: (patch: Partial<Omit<NewMedDraft, "condition" | "tempId">>) => void;
  onConditionChange: (patch: Partial<ConditionDraft>) => void;
  onRemove: () => void;
};

const MED_LABEL =
  "text-[11.5px] text-slate-500";

/** Черновик нового препарата (или дополнительного условия существующего). */
export default function NewMedicationCard({
  draft,
  onChange,
  onConditionChange,
  onRemove,
}: Props) {
  const isNew = draft.existingId == null;

  return (
    <div className="rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 px-4 py-3">
      <div className="flex items-center justify-between">
        <p className="text-[12px] font-bold text-emerald-700">
          {isNew
            ? "Новый препарат"
            : `Дополнительное условие для препарата «${draft.name || "—"}»`}
        </p>
        <button className={REMOVE_BTN} onClick={onRemove} type="button">
          Убрать
        </button>
      </div>

      {isNew && (
        <>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <label className={MED_LABEL}>
              Название *
              <input
                className={`mt-1 ${TEXT_INPUT}`}
                onChange={(e) => onChange({ name: e.target.value })}
                type="text"
                value={draft.name}
              />
            </label>
            <label className={MED_LABEL}>
              Единица
              <input
                className={`mt-1 ${TEXT_INPUT}`}
                onChange={(e) => onChange({ unit: e.target.value })}
                type="text"
                value={draft.unit}
              />
            </label>
          </div>

          <label className={`mt-2 block ${MED_LABEL}`}>
            Рецепт (на препарате)
            <textarea
              className={`mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 font-serif text-[13px] italic`}
              onChange={(e) => onChange({ recipe: e.target.value })}
              placeholder="Например: Sol. Morphini hydrochloridi 1% - 1 ml"
              rows={2}
              value={draft.recipe}
            />
          </label>
        </>
      )}

      <div className="mt-2 space-y-2">
        <p className="text-[11.5px] font-bold text-slate-500">
          Условие применения
        </p>
        <ConditionFields draft={draft.condition} onChange={onConditionChange} />
      </div>
    </div>
  );
}