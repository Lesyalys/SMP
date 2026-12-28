// src/components/medications/MedicationReadonlyCard.tsx
import DoseCalculator from "./DoseCalculator.tsx";
import type { MedicationView } from "../../types/view.ts";

/** Читаемая карточка препарата с условиями назначения. */
export default function MedicationReadonlyCard({
  medication,
}: {
  medication: MedicationView;
}) {
  return (
    <li className="rounded-xl border border-slate-100 bg-[#f7f9fa] px-4 py-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="text-[14px] font-bold text-[#173653]">
          {medication.name ?? "—"}
        </p>
        <div className="flex items-center gap-2">
          {medication.atcCode && (
            <span className="rounded-md bg-[#e8eff5] px-2 py-0.5 text-[11px] font-bold text-[#173653]">
              {medication.atcCode}
            </span>
          )}
          {medication.unit && (
            <span className="text-[11px] text-slate-500">
              {medication.unit}
            </span>
          )}
        </div>
      </div>

      {medication.content && (
        <p className="mt-0.5 text-[11.5px] text-slate-500">
          {medication.content}
        </p>
      )}

      {medication.recipe && (
        <p className="mt-1 whitespace-pre-wrap font-serif text-[12px] italic text-slate-600">
          {medication.recipe}
        </p>
      )}

      {medication.conditions.length > 0 && (
        <ul className="mt-2 space-y-2">
          {medication.conditions.map((c) => (
            <li
              className="rounded-lg border border-slate-200 bg-white px-3 py-2"
              key={c.linkId}
            >
              {c.condition && (
                <p className="text-[12px] text-slate-700">{c.condition}</p>
              )}
              {c.routes && (
                <p className="mt-0.5 text-[12px] text-slate-700">
                  <span className="font-semibold text-slate-600">
                    Пути введения:
                  </span>{" "}
                  {c.routes}
                </p>
              )}
              {(c.doseA != null || c.doseC != null) && (
                <div className="mt-1">
                  <DoseCalculator
                    doseA={c.doseA}
                    doseC={c.doseC}
                    unit={medication.unit}
                  />
                </div>
              )}
              {c.priority && (
                <p className="mt-0.5 text-[12px] text-slate-700">
                  <span className="font-semibold text-slate-600">
                    Приоритет:
                  </span>{" "}
                  {c.priority}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
