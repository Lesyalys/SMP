// src/lib/consultant.ts
/** Преобразование результата поиска в узел дерева МКБ-10 для перехода к карте. */
import type { ConsultantResult, Icd10Item } from "../types/db.ts";

/**
 * Узел ICD10 для открытия карты вызова; null, если результат не привязан
 * к коду МКБ-10 (тогда переходить некуда).
 */
export function toIcd10Item(result: ConsultantResult): Icd10Item | null {
  if (result.icd10Id == null) return null;

  return {
    ID: result.icd10Id,
    MKB_CODE: result.mkbCode ?? "",
    MKB_NAME: result.mkbName ?? "",
    ID_PARENT: result.idParent,
    REC_CODE: result.recCode,
  };
}