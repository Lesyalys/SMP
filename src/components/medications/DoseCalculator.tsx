// src/components/medications/DoseCalculator.tsx
import { useState } from "react";
import {
  doseModeLabel,
  isWeightDose,
  parseWeight,
  resolveDose,
} from "../../lib/dose.ts";
import type { DoseMode } from "../../lib/dose.ts";

type Props = {
  doseA: number | null;
  doseC: number | null;
  /** Тип препарата (UNIT): от веса считается только «амп», остальные — статически. */
  unit?: string | null;
  /** Без пояснения про формулу. */
  compact?: boolean;
};

const MODES: Array<[DoseMode, string]> = [
  ["adult", "Взрослый"],
  ["child", "Ребёнок"],
];

/** Калькулятор дозы: по весу для ампул, статический — для остальных форм. */
export default function DoseCalculator({ doseA, doseC, unit, compact }: Props) {
  const [mode, setMode] = useState<DoseMode>("adult");
  const [weight, setWeight] = useState("");

  const byWeight = isWeightDose(unit);
  const weightKg = parseWeight(weight);
  const baseDose = mode === "adult" ? doseA : doseC;
  const result = resolveDose(baseDose, weightKg, unit);
  const unitLabel = unit?.trim() || null;

  return (
    <div className="rounded-lg border border-dashed border-[#c7d2fe] bg-[#eef2ff] px-3 py-2">
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
          {MODES.map(([value, label]) => (
            <button
              className={`rounded-md px-3 py-1.5 text-[12px] font-bold transition ${
                mode === value
                  ? "bg-[#173653] text-white"
                  : "text-slate-500 hover:text-[#173653]"
              }`}
              key={value}
              onClick={() => setMode(value)}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>

        {byWeight && (
          <label className="flex items-center gap-2">
            <span className="text-[12px] font-semibold text-slate-600">
              Вес
            </span>
            <input
              className="w-20 rounded-md border border-slate-200 bg-white px-2 py-1.5 text-[13px] font-semibold text-[#13263c] outline-none focus:border-[#356181]"
              inputMode="decimal"
              min={0}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="кг"
              step="0.1"
              type="number"
              value={weight}
            />
            <span className="text-[12px] text-slate-400">кг</span>
          </label>
        )}
      </div>

      <div className="mt-2">
        {byWeight && weightKg <= 0 && (
          <p className="text-[11.5px] text-slate-500">
            Введите вес, чтобы рассчитать дозу
          </p>
        )}
        {(!byWeight || weightKg > 0) && baseDose == null && (
          <p className="text-[11.5px] text-slate-500">
            Для режима «{doseModeLabel(mode)}» доза не задана
          </p>
        )}
        {byWeight && weightKg > 0 && baseDose != null && result != null && (
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-[11.5px] text-slate-500">
              {doseModeLabel(mode)}: <strong>{baseDose}</strong> × {weightKg} кг
              =
            </span>
            <span className="text-[15px] font-extrabold text-[#173653]">
              {result}
            </span>
            <span className="text-[11px] text-slate-400">(расчётная доза)</span>
          </div>
        )}
        {!byWeight && baseDose != null && result != null && (
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-[11.5px] text-slate-500">
              {doseModeLabel(mode)}:
            </span>
            <span className="text-[15px] font-extrabold text-[#173653]">
              {result}
            </span>
            {unitLabel && (
              <span className="text-[12px] font-semibold text-slate-600">
                {unitLabel}
              </span>
            )}
            <span className="text-[11px] text-slate-400">
              (фиксированная доза)
            </span>
          </div>
        )}
      </div>

      {!compact && (
        <p className="mt-1 text-[11px] text-slate-400">
          {byWeight
            ? "Расчёт по весу: доза препарата × вес."
            : "Доза фиксированная и не зависит от веса."}
        </p>
      )}
    </div>
  );
}
