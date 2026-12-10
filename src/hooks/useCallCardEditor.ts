// src/hooks/useCallCardEditor.ts
import { useCallback, useEffect, useState } from "react";
import { useToast } from "../components/toast.ts";
import { ensureSmpCard } from "../DB/templates.ts";
import { useCardSave } from "./useCardSave.ts";
import { useDiagnosisCard } from "./useDiagnosisCard.ts";
import { useEditorAuth } from "./useEditorAuth.ts";
import { useMedDrafts } from "./useMedDrafts.ts";
import { useTacticsDrafts } from "./useTacticsDrafts.ts";
import { useTemplateDraft } from "./useTemplateDraft.ts";
import { templateFields } from "../lib/templateDraft.ts";
import type { SaveCardInput } from "../DB/saveDiagnosisCard.ts";
import type { AtxNode, Icd10Item, MedicationEditTarget } from "../types/db.ts";

/** Вся логика карты вызова: выбор кода, черновики, режим правки, сохранение. */
export function useCallCardEditor(initialSelected: Icd10Item | null) {
  const { notify } = useToast();
  const card = useDiagnosisCard();
  const medDrafts = useMedDrafts(card.medications);
  const tacticDrafts = useTacticsDrafts(card.tactics);
  const template = useTemplateDraft(card.template);
  const auth = useEditorAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<MedicationEditTarget | null>(null);

  const { selected } = card;

  const select = useCallback(
    async (item: Icd10Item) => {
      setIsEditing(false);
      await card.load(item);
    },
    [card],
  );

  useEffect(() => {
    if (initialSelected) void card.load(initialSelected);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSelected]);

  const startEditing = () =>
    auth.runWhenAuthorized(async () => {
      if (!card.smp || !card.template) {
        const ensured = await ensureSmpCard(card.selected!.ID);
        if (!ensured) {
          notify("Не удалось добавить диагноз в базу СМП", "error");
          return;
        }
        card.attachSmpCard(ensured.smp, ensured.template);
      }
      setIsEditing(true);
    });

  const cancelEditing = () => {
    template.reset();
    medDrafts.actions.reset();
    tacticDrafts.actions.reset();
    setPickerOpen(false);
    setIsEditing(false);
  };

  const collect = (): SaveCardInput | null => {
    if (!selected) return null;
    return {
      icd10Id: selected.ID,
      smp: card.smp,
      template: card.template,
      templateDraft: template.draft,
      tactics: card.tactics,
      tacticsDraft: tacticDrafts.drafts,
      medications: card.medications,
      medDrafts: medDrafts.drafts,
    };
  };

  const saveState = useCardSave({
    notify,
    collect,
    onSaved: async () => {
      setIsEditing(false);
      setPickerOpen(false);
      await card.reload();
    },
  });

  const pickMedication = (med: AtxNode) => {
    medDrafts.actions.addExisting(med);
    setPickerOpen(false);
  };

  const createBlankMedication = () => {
    medDrafts.actions.addBlank();
    setPickerOpen(false);
  };

  const medicationSaved = useCallback(async () => {
    await card.reload();
    notify("Препарат сохранён", "success");
  }, [card, notify]);

  const notice = (() => {
    if (!card.smp) return "Диагноз ещё не в базе СМП. «Режим редактирования» добавит его.";
    if (!card.smp.is_active) return "Диагноз отключён в базе СМП.";
    if (!card.template) return "Шаблон для данного диагноза не заполнен в базе.";
    return null;
  })();

  return {
    card,
    fields: templateFields(card.template),
    templateDraft: template.draft,
    patchTemplate: template.patchDraft,
    medDrafts,
    tacticDrafts,
    isEditing,
    pickerOpen,
    setPickerOpen,
    editTarget,
    setEditTarget,
    select,
    startEditing,
    cancelEditing,
    save: saveState.save,
    saving: saveState.saving,
    pickMedication,
    createBlankMedication,
    medicationSaved,
    auth,
    notice,
  };
}
