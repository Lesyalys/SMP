// src/types/view.ts
/** Плоские модели для отображения (camelCase) — результат нормализации данных БД. */

/** Условие назначения препарата в виде для UI. */
export type MedicationConditionView = {
  /** TACTIK.ID */
  id: number;
  /** DIAGNOSIS_MEDICATION_TACTIC.ID */
  linkId: number;
  condition: string | null;
  routes: string | null;
  doseA: number | null;
  doseC: number | null;
  priority: string | null;
};

/** Препарат карты в виде для UI. */
export type MedicationView = {
  id: number;
  name: string | null;
  content: string | null;
  unit: string | null;
  recipe: string | null;
  atcCode: string | null;
  atcName: string | null;
  atcNameEng: string | null;
  /** Код-источник, к которому привязан препарат (для корректного отвязывания). */
  icd10Id: number | null;
  conditions: MedicationConditionView[];
};
