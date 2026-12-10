// src/lib/dose.ts
/** Расчёт дозы препарата по весу пациента. */

export type DoseMode = "adult" | "child";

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

/** Разбор введённого веса (запятая как разделитель). 0 — некорректно. */
export function parseWeight(input: string): number {
  const n = parseFloat(input.replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Подпись режима расчёта. */
export function doseModeLabel(mode: DoseMode): string {
  return mode === "adult" ? "Взрослый" : "Ребёнок";
}