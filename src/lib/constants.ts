// src/lib/constants.ts
/** Общие константы приложения. */

/** Заглушка пустого значения во всех полях карты. */
export const EMPTY = "—";

/** Минимальная длина строки поиска по МКБ-10 и препаратам. */
export const MIN_SEARCH_LENGTH = 2;

/** Минимальная длина запроса к AI-консультанту. */
export const MIN_CONSULTANT_LENGTH = 3;

/** Минимальная длина запроса к ассистенту (жалобы/анамнез/наименование). */
export const MIN_ASSISTANT_LENGTH = 3;

/** Задержка дебаунса поиска, мс. */
export const SEARCH_DEBOUNCE_MS = 300;

/** Время показа уведомления, мс. */
export const TOAST_TIMEOUT_MS = 4500;

/**
 * Разрешённые одиночные листья: могут не иметь детей в SMP_ICD10,
 * но должны отображаться как корни (например, Z51.9 — «Другая медицинская помощь»).
 */
export const ALLOWED_ROOT_LEAVES: ReadonlySet<string> = new Set(["Z51.9"]);

/** Максимальная глубина обхода цепочки предков при сборке карты. */
export const MAX_ANCESTOR_DEPTH = 15;
