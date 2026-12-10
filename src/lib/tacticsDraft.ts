// src/lib/tacticsDraft.ts
import type { DiagnosisTactic } from "../types/db.ts";
import type { TacticsDrafts } from "../types/drafts.ts";
import { makeTempId } from "./id.ts";
import { toggleInArray } from "./sets.ts";

/** Пустое состояние черновиков тактик. */
export const emptyTacticsDrafts: TacticsDrafts = {
  drafts: {},
  newTactics: [],
  deletedTactics: [],
};

/** Тактики БД → черновики (новые и удалённые сбрасываются). */
export function tacticsToDrafts(tactics: DiagnosisTactic[]): TacticsDrafts {
  const drafts: TacticsDrafts["drafts"] = {};
  for (const t of tactics) drafts[t.linkId] = { text: t.text };
  return { ...emptyTacticsDrafts, drafts };
}

/** Текст тактики с учётом черновика. */
export function tacticTextOf(
  tactic: DiagnosisTactic,
  drafts: TacticsDrafts,
): string {
  return drafts.drafts[tactic.linkId]?.text ?? tactic.text;
}

/** Тактики, которые нужно показать (удалённые скрыты). */
export function visibleTactics(
  tactics: DiagnosisTactic[],
  drafts: TacticsDrafts,
): DiagnosisTactic[] {
  return tactics.filter((t) => !drafts.deletedTactics.includes(t.linkId));
}

export function setTacticText(
  state: TacticsDrafts,
  linkId: number,
  text: string,
): TacticsDrafts {
  return {
    ...state,
    drafts: { ...state.drafts, [linkId]: { text } },
  };
}

/** Пометить существующую тактику на удаление / восстановить. */
export function toggleTacticDeletion(
  state: TacticsDrafts,
  linkId: number,
): TacticsDrafts {
  return {
    ...state,
    deletedTactics: toggleInArray(state.deletedTactics, linkId),
  };
}

export function isTacticDeleted(state: TacticsDrafts, linkId: number): boolean {
  return state.deletedTactics.includes(linkId);
}

export function addNewTactic(state: TacticsDrafts): TacticsDrafts {
  return {
    ...state,
    newTactics: [
      ...state.newTactics,
      { tempId: makeTempId("t"), text: "", priority: "" },
    ],
  };
}

export function updateNewTactic(
  state: TacticsDrafts,
  tempId: string,
  text: string,
): TacticsDrafts {
  return {
    ...state,
    newTactics: state.newTactics.map((n) =>
      n.tempId === tempId ? { ...n, text } : n,
    ),
  };
}

export function removeNewTactic(
  state: TacticsDrafts,
  tempId: string,
): TacticsDrafts {
  return {
    ...state,
    newTactics: state.newTactics.filter((n) => n.tempId !== tempId),
  };
}

/** Есть ли несохранённые правки тактик. */
export function tacticsDirty(
  tactics: DiagnosisTactic[],
  drafts: TacticsDrafts,
): boolean {
  if (drafts.newTactics.length > 0 || drafts.deletedTactics.length > 0) return true;
  return tactics.some(
    (t) => drafts.drafts[t.linkId] && drafts.drafts[t.linkId].text !== t.text,
  );
}