// src/lib/medDraft.test.ts
import { describe, expect, it } from "vitest";
import {
  addBlankMedication,
  addExistingMedication,
  addNewCondition,
  buildTactikPatch,
  conditionDraftToValues,
  conditionToDraft,
  emptyDraftsState,
  initMedDrafts,
  isConditionDeleted,
  isMedicationDeleted,
  isNewMedicationValid,
  linkedMedicationIds,
  newMedicationPayload,
  removeNewCondition,
  removeNewMedication,
  toggleConditionDeletion,
  toggleMedicationDeletion,
  updateCondition,
  updateNewCondition,
  updateNewMedication,
  updateNewMedicationCondition,
} from "./medDraft.ts";
import type { AtxNode } from "../types/db.ts";
import type { MedicationConditionView, MedicationView } from "../types/view.ts";

function condition(
  overrides: Partial<MedicationConditionView> = {},
): MedicationConditionView {
  return {
    id: 100,
    linkId: 200,
    condition: "При боли",
    routes: "в/в",
    doseA: 2,
    doseC: 1,
    priority: "1",
    ...overrides,
  };
}

function med(overrides: Partial<MedicationView> = {}): MedicationView {
  return {
    id: 1,
    name: "Анальгин",
    content: null,
    unit: "мл",
    recipe: null,
    atcCode: null,
    atcName: null,
    atcNameEng: null,
    icd10Id: 5,
    conditions: [condition()],
    ...overrides,
  };
}

const atxLeaf: AtxNode = {
  ID: 77,
  NAME: "Кеторолак",
  UNIT: "мг",
  CONTENT: "30 мг",
  PARENT_RECID: 1,
  LEVEL: 2,
  АТХ: null,
};

describe("initMedDrafts", () => {
  it("создаёт черновики условий по каждому препарату", () => {
    const state = initMedDrafts([med()]);
    expect(state.drafts[1].conditions[200]).toEqual({
      routes: "в/в",
      condition: "При боли",
      doseA: "2",
      doseC: "1",
      priority: "1",
    });
  });

  it("без новых и удалённых", () => {
    const state = initMedDrafts([med()]);
    expect(state.newMeds).toEqual([]);
    expect(state.deletedMeds).toEqual([]);
  });
});

describe("conditionToDraft", () => {
  it("приводит числа к строкам и null к пустым строкам", () => {
    expect(conditionToDraft(condition({ doseA: null, routes: null }))).toEqual({
      routes: "",
      condition: "При боли",
      doseA: "",
      doseC: "1",
      priority: "1",
    });
  });
});

describe("updateCondition", () => {
  it("правит одно поле, не мутируя состояние", () => {
    const state = initMedDrafts([med()]);
    const next = updateCondition(state, 1, 200, { doseA: "4" });
    expect(next.drafts[1].conditions[200].doseA).toBe("4");
    expect(next.drafts[1].conditions[200].condition).toBe("При боли");
    expect(state.drafts[1].conditions[200].doseA).toBe("2");
  });
});

describe("новые условия", () => {
  it("добавление, правка и удаление", () => {
    const added = addNewCondition(emptyDraftsState, 1);
    const tempId = added.newConditions[1][0].tempId;
    expect(added.newConditions[1]).toHaveLength(1);

    const updated = updateNewCondition(added, 1, tempId, {
      condition: "Профилактика",
    });
    expect(updated.newConditions[1][0].condition).toBe("Профилактика");

    expect(
      removeNewCondition(updated, 1, tempId).newConditions[1],
    ).toHaveLength(0);
  });
});

describe("удаление", () => {
  it("переключает удаление условия", () => {
    const deleted = toggleConditionDeletion(emptyDraftsState, 1, 200);
    expect(isConditionDeleted(deleted, 1, 200)).toBe(true);
    expect(
      isConditionDeleted(toggleConditionDeletion(deleted, 1, 200), 1, 200),
    ).toBe(false);
  });

  it("переключает удаление препарата", () => {
    const deleted = toggleMedicationDeletion(emptyDraftsState, 1);
    expect(isMedicationDeleted(deleted, 1)).toBe(true);
    expect(isMedicationDeleted(toggleMedicationDeletion(deleted, 1), 1)).toBe(
      false,
    );
  });
});

describe("новые препараты", () => {
  it("выбор из справочника АТХ", () => {
    const state = addExistingMedication(emptyDraftsState, atxLeaf);
    expect(state.newMeds[0].existingId).toBe(77);
    expect(state.newMeds[0].name).toBe("Кеторолак");
  });

  it("не дублирует уже выбранный препарат", () => {
    const once = addExistingMedication(emptyDraftsState, atxLeaf);
    expect(addExistingMedication(once, atxLeaf).newMeds).toHaveLength(1);
  });

  it("игнорирует группы АТХ (LEVEL 1)", () => {
    const group: AtxNode = { ...atxLeaf, LEVEL: 1 };
    expect(addExistingMedication(emptyDraftsState, group).newMeds).toHaveLength(
      0,
    );
  });

  it("пустой препарат «с нуля»", () => {
    const state = addBlankMedication(emptyDraftsState);
    expect(state.newMeds[0].existingId).toBeNull();
    expect(state.newMeds[0].name).toBe("");
  });

  it("правка полей и условия", () => {
    const added = addBlankMedication(emptyDraftsState);
    const tempId = added.newMeds[0].tempId;
    const named = updateNewMedication(added, tempId, { name: "Новый" });
    expect(named.newMeds[0].name).toBe("Новый");

    const withCondition = updateNewMedicationCondition(named, tempId, {
      doseA: "5",
    });
    expect(withCondition.newMeds[0].condition.doseA).toBe("5");
    expect(removeNewMedication(withCondition, tempId).newMeds).toHaveLength(0);
  });
});

describe("linkedMedicationIds", () => {
  it("объединяет привязанные и выбранные препараты", () => {
    const state = addExistingMedication(emptyDraftsState, atxLeaf);
    expect(linkedMedicationIds([med()], state)).toEqual([1, 77]);
  });
});

describe("conditionDraftToValues", () => {
  it("пустые строки превращаются в null", () => {
    expect(
      conditionDraftToValues({
        routes: "",
        condition: "",
        doseA: "",
        doseC: "",
        priority: "",
      }),
    ).toEqual({
      ROUTES: null,
      CONDITION: null,
      DOSE_A: null,
      DOSE_C: null,
      PRIORITY: null,
    });
  });

  it("числа парсит с запятой", () => {
    const values = conditionDraftToValues({
      routes: "в/м",
      condition: "При боли",
      doseA: "1,5",
      doseC: "0.5",
      priority: "2",
    });
    expect(values.DOSE_A).toBe(1.5);
    expect(values.DOSE_C).toBe(0.5);
    expect(values.ROUTES).toBe("в/м");
  });
});

describe("buildTactikPatch", () => {
  it("пустой патч без изменений", () => {
    const draft = conditionToDraft(condition());
    expect(buildTactikPatch(draft, condition())).toEqual({});
  });

  it("включает только изменённые поля", () => {
    const draft = { ...conditionToDraft(condition()), doseA: "7" };
    expect(buildTactikPatch(draft, condition())).toEqual({ DOSE_A: 7 });
  });
});

describe("newMedicationPayload / isNewMedicationValid", () => {
  it("формирует payload с очисткой строк", () => {
    const state = addBlankMedication(emptyDraftsState);
    const draft = {
      ...state.newMeds[0],
      name: "  Магнезия  ",
      unit: " мл ",
      condition: {
        routes: "в/в",
        condition: "При гипертонии",
        doseA: "10",
        doseC: "",
        priority: "",
      },
    };
    expect(newMedicationPayload(draft)).toEqual({
      NAME: "Магнезия",
      UNIT: "мл",
      CONTENT: null,
      RECIPE: null,
      ROUTES: "в/в",
      CONDITION: "При гипертонии",
      DOSE_A: 10,
      DOSE_C: null,
      PRIORITY: null,
    });
  });

  it("валиден при имени или выборе из справочника", () => {
    const state = addBlankMedication(emptyDraftsState);
    expect(isNewMedicationValid(state.newMeds[0])).toBe(false);
    expect(isNewMedicationValid({ ...state.newMeds[0], name: "Тест" })).toBe(
      true,
    );
    expect(isNewMedicationValid({ ...state.newMeds[0], existingId: 5 })).toBe(
      true,
    );
  });
});
