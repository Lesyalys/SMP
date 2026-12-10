// src/hooks/useCardSave.ts
import { useCallback, useState } from "react";
import { saveDiagnosisCard } from "../DB/saveDiagnosisCard.ts";
import type { SaveCardInput } from "../DB/saveDiagnosisCard.ts";
import type { DiseaseTemplateFull, SmpIcd10 } from "../types/db.ts";
import type { ToastKind } from "../components/toast.ts";

type Options = {
  notify: (message: string, kind?: ToastKind) => void;
  /** Данные для сохранения на момент нажатия «Сохранить». */
  collect: () => SaveCardInput | null;
  /** Перечитать карту с сервера после успешной записи. */
  onSaved: (card: {
    smp: SmpIcd10;
    template: DiseaseTemplateFull;
  }) => Promise<void> | void;
};

/** Сохранение карты вызова: флаг процесса + уведомления об ошибках. */
export function useCardSave({ notify, collect, onSaved }: Options) {
  const [saving, setSaving] = useState(false);

  const save = useCallback(async () => {
    const input = collect();
    if (!input) return false;

    setSaving(true);
    const result = await saveDiagnosisCard(input);
    setSaving(false);

    if (!result.ok) {
      notify(result.error ?? "Ошибка сохранения", "error");
      return false;
    }
    if (result.smp && result.template) await onSaved({ smp: result.smp, template: result.template });
    notify("Изменения сохранены", "success");
    return true;
  }, [collect, notify, onSaved]);

  return { saving, save };
}
