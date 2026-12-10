// src/hooks/useMedDrafts.test.ts
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useMedDrafts } from "./useMedDrafts.ts";
import type { AtxNode } from "../types/db.ts";
import type { MedicationView } from "../types/view.ts";

const items: MedicationView[] = [
  {
    id: 1,
    name: "Анальгин",
    content: null,
    unit: "мл",
    recipe: null,
    atcCode: null,
    atcName: null,
    atcNameEng: null,
    icd10Id: 5,
    conditions: [
      {
        id: 100,
        linkId: 200,
        condition: "При боли",
        routes: "в/в",
        doseA: 2,
        doseC: 1,
        priority: null,
      },
    ],
  },
];

const leaf: AtxNode = {
  ID: 77,
  NAME: "Кеторолак",
  UNIT: "мг",
  CONTENT: null,
  PARENT_RECID: 1,
  LEVEL: 2,
  АТХ: null,
};

describe("useMedDrafts", () => {
  it("инициализирует черновики из препаратов", () => {
    const { result } = renderHook(() => useMedDrafts(items));
    expect(result.current.drafts.drafts[1].conditions[200].routes).toBe("в/в");
  });

  it("правит условие существующего препарата", () => {
    const { result } = renderHook(() => useMedDrafts(items));

    act(() => result.current.actions.updateCondition(1, 200, { doseA: "9" }));
    expect(result.current.drafts.drafts[1].conditions[200].doseA).toBe("9");
  });

  it("добавляет и удаляет новое условие", () => {
    const { result } = renderHook(() => useMedDrafts(items));

    act(() => result.current.actions.addCondition(1));
    const tempId = result.current.drafts.newConditions[1][0].tempId;
    expect(tempId).toBeTruthy();

    act(() =>
      result.current.actions.updateNewCondition(1, tempId, {
        condition: "Профилактика",
      }),
    );
    expect(result.current.drafts.newConditions[1][0].condition).toBe(
      "Профилактика",
    );

    act(() => result.current.actions.removeNewCondition(1, tempId));
    expect(result.current.drafts.newConditions[1]).toHaveLength(0);
  });

  it("переключает удаление условия и препарата", () => {
    const { result } = renderHook(() => useMedDrafts(items));

    act(() => result.current.actions.toggleConditionDeletion(1, 200));
    expect(result.current.drafts.deletedConditions).toHaveLength(1);

    act(() => result.current.actions.toggleMedicationDeletion(1));
    expect(result.current.drafts.deletedMeds).toContain(1);
  });

  it("добавляет препарат из справочника и пустой", () => {
    const { result } = renderHook(() => useMedDrafts(items));

    act(() => result.current.actions.addExisting(leaf));
    expect(result.current.drafts.newMeds[0].name).toBe("Кеторолак");

    act(() => result.current.actions.addBlank());
    expect(result.current.drafts.newMeds).toHaveLength(2);

    const tempId = result.current.drafts.newMeds[1].tempId;
    act(() =>
      result.current.actions.updateNewMedication(tempId, { name: "Новый" }),
    );
    expect(result.current.drafts.newMeds[1].name).toBe("Новый");

    act(() =>
      result.current.actions.updateNewMedicationCondition(tempId, {
        routes: "в/м",
      }),
    );
    expect(result.current.drafts.newMeds[1].condition.routes).toBe("в/м");

    act(() => result.current.actions.removeNewMedication(tempId));
    expect(result.current.drafts.newMeds).toHaveLength(1);
  });

  it("reset и clear", () => {
    const { result } = renderHook(() => useMedDrafts(items));

    act(() => result.current.actions.addBlank());
    act(() => result.current.actions.reset());
    expect(result.current.drafts.newMeds).toHaveLength(0);
    expect(result.current.drafts.drafts[1]).toBeTruthy();

    act(() => result.current.actions.clear());
    expect(result.current.drafts.drafts).toEqual({});
  });
});
