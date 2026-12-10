// src/hooks/useTacticsDrafts.ts
import { useCallback, useState } from "react";
import {
  addNewTactic,
  emptyTacticsDrafts,
  removeNewTactic,
  setTacticText,
  tacticsToDrafts,
  toggleTacticDeletion,
  updateNewTactic,
} from "../lib/tacticsDraft.ts";
import type { DiagnosisTactic } from "../types/db.ts";
import type { TacticsDrafts } from "../types/drafts.ts";

export type TacticsDraftActions = {
  setText: (linkId: number, text: string) => void;
  toggleDelete: (linkId: number) => void;
  add: () => void;
  updateNew: (tempId: string, text: string) => void;
  removeNew: (tempId: string) => void;
  reset: () => void;
  clear: () => void;
};

/** Черновики тактик диагноза: локальные правки до сохранения. */
export function useTacticsDrafts(tactics: DiagnosisTactic[]): {
  drafts: TacticsDrafts;
  actions: TacticsDraftActions;
} {
  const [drafts, setDrafts] = useState<TacticsDrafts>(() =>
    tacticsToDrafts(tactics),
  );

  // Пересчёт черновиков при смене тактик (без эффекта) — паттерн React
  // «adjust state while rendering».
  const [source, setSource] = useState(tactics);
  if (source !== tactics) {
    setSource(tactics);
    setDrafts(tacticsToDrafts(tactics));
  }

  const setText = useCallback(
    (linkId: number, text: string) =>
      setDrafts((prev) => setTacticText(prev, linkId, text)),
    [],
  );
  const toggleDelete = useCallback(
    (linkId: number) => setDrafts((prev) => toggleTacticDeletion(prev, linkId)),
    [],
  );
  const add = useCallback(() => setDrafts(addNewTactic), []);
  const updateNew = useCallback(
    (tempId: string, text: string) =>
      setDrafts((prev) => updateNewTactic(prev, tempId, text)),
    [],
  );
  const removeNew = useCallback(
    (tempId: string) => setDrafts((prev) => removeNewTactic(prev, tempId)),
    [],
  );
  const reset = useCallback(
    () => setDrafts(tacticsToDrafts(tactics)),
    [tactics],
  );
  const clear = useCallback(() => setDrafts(emptyTacticsDrafts), []);

  return {
    drafts,
    actions: { setText, toggleDelete, add, updateNew, removeNew, reset, clear },
  };
}
