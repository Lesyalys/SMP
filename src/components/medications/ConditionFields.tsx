// src/components/medications/ConditionFields.tsx
import RoutesSelect from "../fields/RoutesSelect.tsx";
import { NUMBER_INPUT, TEXT_INPUT } from "../ui/styles.ts";
import type { ConditionDraft } from "../../types/drafts.ts";

type Props = {
  draft: ConditionDraft;
  onChange: (patch: Partial<ConditionDraft>) => void;
  /** Показывать поле «Приоритет». */
  showPriority?: boolean;
};

/** Поля редактирования условия назначения препарата. */
export default function ConditionFields({
  draft,
  onChange,
  showPriority = true,
}: Props) {
  return (
    <div className="space-y-2">
      <input
        type="text"
        value={draft.condition}
        onChange={(e) => onChange({ condition: e.target.value })}
        placeholder="Условие"
        className={TEXT_INPUT}
      />

      <RoutesSelect
        value={draft.routes}
        onChange={(routes) => onChange({ routes })}
      />

      <div className="grid grid-cols-2 gap-2">
        <input
          type="number"
          step="0.01"
          value={draft.doseA}
          onChange={(e) => onChange({ doseA: e.target.value })}
          placeholder="Доза взр."
          className={NUMBER_INPUT}
        />
        <input
          type="number"
          step="0.01"
          value={draft.doseC}
          onChange={(e) => onChange({ doseC: e.target.value })}
          placeholder="Доза реб."
          className={NUMBER_INPUT}
        />
      </div>

      {showPriority && (
        <input
          type="text"
          value={draft.priority}
          onChange={(e) => onChange({ priority: e.target.value })}
          placeholder="Приоритет"
          className={TEXT_INPUT}
        />
      )}
    </div>
  );
}
