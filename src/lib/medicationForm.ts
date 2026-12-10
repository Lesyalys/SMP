// src/lib/medicationForm.ts
import type { AtxAmbulancePatch, MedicationEditTarget } from "../types/db.ts";
import type { MedicationView } from "../types/view.ts";

/** Препарат карты → цель редактора карточки. */
export function editTargetFromView(med: MedicationView): MedicationEditTarget {
  return {
    id: med.id,
    NAME: med.name,
    UNIT: med.unit,
    CONTENT: med.content,
    RECIPE: med.recipe,
  };
}

/** Форма редактирования карточки препарата (значения — строки UI). */
export type MedicationForm = {
  NAME: string;
  UNIT: string;
  CONTENT: string;
  RECIPE: string;
};

/** Пустая форма. */
export function emptyMedicationForm(): MedicationForm {
  return { NAME: "", UNIT: "", CONTENT: "", RECIPE: "" };
}

/** Карточка препарата → форма. */
export function medicationFormFromTarget(
  target: MedicationEditTarget | null,
): MedicationForm {
  return {
    NAME: target?.NAME ?? "",
    UNIT: target?.UNIT ?? "",
    CONTENT: target?.CONTENT ?? "",
    RECIPE: target?.RECIPE ?? "",
  };
}

/**
 * Патч ATX_AMBULANCE только из изменённых полей.
 * Пустая строка сохраняется как null.
 */
export function buildMedicationPatch(
  form: MedicationForm,
  target: MedicationEditTarget | null,
): AtxAmbulancePatch {
  const fields: Array<keyof MedicationForm> = [
    "NAME",
    "UNIT",
    "CONTENT",
    "RECIPE",
  ];
  const patch: AtxAmbulancePatch = {};

  for (const field of fields) {
    const next = form[field].trim();
    if (next === (target?.[field] ?? "")) continue;
    patch[field] = next || null;
  }
  return patch;
}

/** Проверка формы препарата. Возвращает текст ошибки или null. */
export function validateMedicationForm(form: MedicationForm): string | null {
  return form.NAME.trim() ? null : "Название препарата обязательно";
}
