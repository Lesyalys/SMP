// src/lib/normalize.ts
import type { AtxItem, MedicationWithCondition } from "../types/db.ts";
import type { MedicationConditionView, MedicationView } from "../types/view.ts";

/** PostgREST может вернуть связанную запись объектом или массивом. */
export function first<T>(v: T | T[] | null | undefined): T | null {
  if (!v) return null;
  return Array.isArray(v) ? (v[0] ?? null) : v;
}

function atxToView(a: AtxItem | null) {
  return {
    atcCode: a?.ATC_CODE ?? null,
    atcName: a?.ATC_NAME ?? null,
    atcNameEng: a?.ATC_NAME_ENG ?? null,
  };
}

function conditionToView(
  c: MedicationWithCondition["conditions"][number],
): MedicationConditionView {
  return {
    id: c.ID,
    linkId: c.LINK_ID,
    condition: c.CONDITION,
    routes: c.ROUTES,
    doseA: c.DOSE_A,
    doseC: c.DOSE_C,
    priority: c.PRIORITY,
  };
}

/** Препарат БД → плоская модель для UI. */
export function toMedicationView(m: MedicationWithCondition): MedicationView {
  return {
    id: m.med.ID,
    name: m.med.NAME,
    content: m.med.CONTENT,
    unit: m.med.UNIT,
    recipe: m.med.RECIPE,
    icd10Id: m.med._icd10Id ?? null,
    ...atxToView(first(m.med.АТХ)),
    conditions: m.conditions.map(conditionToView),
  };
}

/** Список препаратов БД → список моделей UI. */
export function flattenConditions(
  items: MedicationWithCondition[] | null,
): MedicationView[] {
  return (items ?? []).map(toMedicationView);
}