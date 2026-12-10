// src/lib/tacticsDraft.test.ts
import { describe, expect, it } from "vitest";
import {
  addNewTactic,
  emptyTacticsDrafts,
  isTacticDeleted,
  removeNewTactic,
  setTacticText,
  tacticsDirty,
  tacticsToDrafts,
  tacticTextOf,
  toggleTacticDeletion,
  updateNewTactic,
  visibleTactics,
} from "./tacticsDraft.ts";
import type { DiagnosisTactic } from "../types/db.ts";

const tactics: DiagnosisTactic[] = [
  { linkId: 10, tactikId: 1, text: "Госпитализация", priority: null },
  { linkId: 20, tactikId: 2, text: "ЭКГ", priority: null },
];

describe("tacticsToDrafts", () => {
  it("строит черновики по linkId", () => {
    expect(tacticsToDrafts(tactics).drafts).toEqual({
      10: { text: "Госпитализация" },
      20: { text: "ЭКГ" },
    });
  });

  it("сбрасывает новые и удалённые", () => {
    const drafts = tacticsToDrafts(tactics);
    expect(drafts.newTactics).toEqual([]);
    expect(drafts.deletedTactics).toEqual([]);
  });
});

describe("tacticTextOf", () => {
  it("берёт текст черновика, если он есть", () => {
    const drafts = setTacticText(emptyTacticsDrafts, 10, "Новый текст");
    expect(tacticTextOf(tactics[0], drafts)).toBe("Новый текст");
  });

  it("иначе — текст тактики", () => {
    expect(tacticTextOf(tactics[0], emptyTacticsDrafts)).toBe("Госпитализация");
  });
});

describe("visibleTactics", () => {
  it("скрывает удалённые тактики", () => {
    const drafts = toggleTacticDeletion(emptyTacticsDrafts, 10);
    expect(visibleTactics(tactics, drafts).map((t) => t.linkId)).toEqual([20]);
  });
});

describe("toggleTacticDeletion / isTacticDeleted", () => {
  it("переключает удаление", () => {
    const deleted = toggleTacticDeletion(emptyTacticsDrafts, 10);
    expect(isTacticDeleted(deleted, 10)).toBe(true);
    expect(isTacticDeleted(toggleTacticDeletion(deleted, 10), 10)).toBe(false);
  });
});

describe("новые тактики", () => {
  it("добавление, правка и удаление", () => {
    const added = addNewTactic(emptyTacticsDrafts);
    expect(added.newTactics).toHaveLength(1);
    const tempId = added.newTactics[0].tempId;

    const updated = updateNewTactic(added, tempId, "Наблюдение");
    expect(updated.newTactics[0].text).toBe("Наблюдение");

    expect(removeNewTactic(updated, tempId).newTactics).toHaveLength(0);
  });
});

describe("tacticsDirty", () => {
  it("чисто без правок", () => {
    expect(tacticsDirty(tactics, tacticsToDrafts(tactics))).toBe(false);
  });

  it("грязно при изменении текста", () => {
    const drafts = setTacticText(tacticsToDrafts(tactics), 10, "Другое");
    expect(tacticsDirty(tactics, drafts)).toBe(true);
  });

  it("грязно при новых или удалённых", () => {
    expect(tacticsDirty(tactics, addNewTactic(emptyTacticsDrafts))).toBe(true);
    expect(
      tacticsDirty(tactics, toggleTacticDeletion(emptyTacticsDrafts, 10)),
    ).toBe(true);
  });
});
