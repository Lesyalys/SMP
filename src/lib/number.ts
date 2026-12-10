// src/lib/number.ts
/** Разбор числовых полей формы. */

/**
 * Строка формы → число или null (пустая строка/мусор → null).
 * Запятая трактуется как десятичная точка.
 */
export function parseOptionalNumber(input: string): number | null {
  if (input.trim() === "") return null;
  const n = Number(input.replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

/** Число или null → строка для поля формы. */
export function numberToInput(value: number | null): string {
  return value == null ? "" : String(value);
}

/** ID_PARENT приходит из PostgREST строкой; приводим к числу или null. */
export function parseId(value: unknown): number | null {
  if (value == null) return null;
  const trimmed = String(value).trim();
  if (!/^\d+$/.test(trimmed)) return null;
  return Number(trimmed);
}
