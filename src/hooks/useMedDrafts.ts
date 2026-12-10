// src/hooks/useMedDrafts.ts
import { useCallback, useState } from "react";
import {
  addBlankMedication,
  addExistingMedication,
  addNewCondition,
  emptyDraftsState,
  initMedDrafts,
  removeNewCondition,
  removeNewMedication,
  toggleConditionDeletion,
  toggleMedicationDeletion,
  updateCondition,
  updateNewCondition,
  updateNewMedication,
  updateNewMedicationCondition,
} from "../lib/medDraft.ts";
import type {
  ConditionDraft,
  DraftsState,
  NewMedDraft,
} from "../types/drafts.ts";
import type { AtxNode } from "../types/db.ts";
import type { MedicationView } from "../types/view.ts";

/** Действия над черновиками препаратов (используются в UI). */
export type MedDraftActions = {
  updateCondition: (
    medId: number,
    linkId: number,
    patch: Partial<ConditionDraft>,
  ) => void;
  addCondition: (medId: number) => void;
  updateNewCondition: (
    medId: number,
    tempId: string,
    patch: Partial<ConditionDraft>,
  ) => void;
  removeNewCondition: (medId: number, tempId: string) => void;
  toggleConditionDeletion: (medId: number, linkId: number) => void;
  toggleMedicationDeletion: (medId: number) => void;
  addExisting: (med: AtxNode) => void;
  addBlank: () => void;
  updateNewMedication: (
    tempId: string,
    patch: Partial<Omit<NewMedDraft, "condition" | "tempId">>,
  ) => void;
  updateNewMedicationCondition: (
    tempId: string,
    patch: Partial<ConditionDraft>,
  ) => void;
  removeNewMedication: (tempId: string) => void;
  reset: () => void;
  clear: () => void;
};

/** Черновики препаратов карты: локальные правки до сохранения. */
export function useMedDrafts(items: MedicationView[]): {
  drafts: DraftsState;
  actions: MedDraftActions;
} {
  const [drafts, setDrafts] = useState<DraftsState>(() => initMedDrafts(items));

  // Пересчёт черновиков при смене препаратов (без эффекта).
  const [source, setSource] = useState(items);
  if (source !== items) {
    setSource(items);
    setDrafts(initMedDrafts(items));
  }

  const apply = useCallback(
    (fn: (prev: DraftsState) => DraftsState) => setDrafts(fn),
    [],
  );

  const actions: MedDraftActions = {
    updateCondition: (medId, linkId, patch) =>
      apply((prev) => updateCondition(prev, medId, linkId, patch)),
    addCondition: (medId) => apply((prev) => addNewCondition(prev, medId)),
    updateNewCondition: (medId, tempId, patch) =>
      apply((prev) => updateNewCondition(prev, medId, tempId, patch)),
    removeNewCondition: (medId, tempId) =>
      apply((prev) => removeNewCondition(prev, medId, tempId)),
    toggleConditionDeletion: (medId, linkId) =>
      apply((prev) => toggleConditionDeletion(prev, medId, linkId)),
    toggleMedicationDeletion: (medId) =>
      apply((prev) => toggleMedicationDeletion(prev, medId)),
    addExisting: (med) => apply((prev) => addExistingMedication(prev, med)),
    addBlank: () => apply(addBlankMedication),
    updateNewMedication: (tempId, patch) =>
      apply((prev) => updateNewMedication(prev, tempId, patch)),
    updateNewMedicationCondition: (tempId, patch) =>
      apply((prev) => updateNewMedicationCondition(prev, tempId, patch)),
    removeNewMedication: (tempId) =>
      apply((prev) => removeNewMedication(prev, tempId)),
    reset: () => setDrafts(initMedDrafts(items)),
    clear: () => setDrafts(emptyDraftsState),
  };

  return { drafts, actions };
}
