// src/lib/dose.ts
/** Расчёт дозы препарата: по весу для ампул, статически для остальных форм. */

export type DoseMode = "adult" | "child";

/**
 * Доза зависит от веса только у ампул (UNIT = «амп»): у таблеток, суспензий,
 * суппозиториев и т. п. доза фиксированная и от веса не пересчитывается.
 */
export function isWeightDose(unit: string | null | undefined): boolean {
  const normalized = (unit ?? "").trim().toLowerCase();
  return normalized === "амп" || normalized.startsWith("амп.");
}

/**
 * Расчётная доза = базовая доза × вес (кг), округление до 2 знаков.
 * Возвращает null, если доза не задана или вес некорректен.
 */
export function calcDose(
  baseDose: number | null,
  weightKg: number,
): number | null {
  if (baseDose == null || !Number.isFinite(weightKg) || weightKg <= 0) {
    return null;
  }
  return +(baseDose * weightKg).toFixed(2);
}

/**
 * Итоговая доза по типу препарата: для ампул — от веса, для остальных
 * форм — статическое значение базовой дозы.
 */
export function resolveDose(
  baseDose: number | null,
  weightKg: number,
  unit: string | null | undefined,
): number | null {
  if (baseDose == null) return null;
  if (isWeightDose(unit)) return calcDose(baseDose, weightKg);
  return baseDose;
}

/** Разбор введённого веса (запятая как разделитель). 0 — некорректно. */
export function parseWeight(input: string): number {
  const n = parseFloat(input.replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Подпись режима расчёта. */
export function doseModeLabel(mode: DoseMode): string {
  return mode === "adult" ? "Взрослый" : "Ребёнок";
}
