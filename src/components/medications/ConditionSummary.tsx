// src/components/medications/ConditionSummary.tsx
import type { MedicationConditionView } from "../../types/view.ts";

/** Короткое читаемое представление условия назначения. */
export default function ConditionSummary({
  condition,
}: {
  condition: MedicationConditionView;
}) {
  const { doseA, doseC } = condition;
  return (
    <div className="mt-1 text-[12px] text-slate-600">
      {condition.condition && (
        <p>
          <b>Условие:</b> {condition.condition}
        </p>
      )}
      {condition.routes && (
        <p>
          <b>Пути:</b> {condition.routes}
        </p>
      )}
      {(doseA != null || doseC != null) && (
        <p>
          <b>Дозы:</b> {doseA != null && <>взр. {doseA}</>}
          {doseA != null && doseC != null && " · "}
          {doseC != null && <>реб. {doseC}</>}
        </p>
      )}
      {condition.priority && (
        <p>
          <b>Приоритет:</b> {condition.priority}
        </p>
      )}
    </div>
  );
}