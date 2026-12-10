// src/hooks/useMedicationEditor.ts
import { useCallback, useState } from "react";
import { updateAtxAmbulance } from "../DB/medications.ts";
import {
  buildMedicationPatch,
  medicationFormFromTarget,
  validateMedicationForm,
} from "../lib/medicationForm.ts";
import { isPatchEmpty } from "../lib/templateDraft.ts";
import type { MedicationForm } from "../lib/medicationForm.ts";
import type { MedicationEditTarget } from "../types/db.ts";

/** Состояние и сохранение модального редактора карточки препарата. */
export function useMedicationEditor(target: MedicationEditTarget | null) {
  const [form, setForm] = useState<MedicationForm>(() =>
    medicationFormFromTarget(target),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Пересчёт формы при смене цели правки (без эффекта).
  const [source, setSource] = useState(target);
  if (source !== target) {
    setSource(target);
    setForm(medicationFormFromTarget(target));
    setError(null);
  }

  const patchForm = useCallback(
    (patch: Partial<MedicationForm>) =>
      setForm((prev) => ({ ...prev, ...patch })),
    [],
  );

  /** Сохраняет изменения. Возвращает true при успехе. */
  const save = useCallback(async (): Promise<boolean> => {
    if (!target) return false;

    const invalid = validateMedicationForm(form);
    if (invalid) {
      setError(invalid);
      return false;
    }

    setSaving(true);
    setError(null);
    const patch = buildMedicationPatch(form, target);
    const ok =
      isPatchEmpty(patch) || (await updateAtxAmbulance(target.id, patch));
    setSaving(false);

    if (!ok) setError("Не удалось сохранить препарат");
    return ok;
  }, [form, target]);

  return { form, patchForm, saving, error, save };
}
