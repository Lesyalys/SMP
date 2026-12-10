// src/lib/medicationForm.test.ts
import { describe, expect, it } from "vitest";
import {
  buildMedicationPatch,
  editTargetFromView,
  emptyMedicationForm,
  medicationFormFromTarget,
  validateMedicationForm,
} from "./medicationForm.ts";
import type { AtxNode } from "../types/db.ts";
import type { MedicationView } from "../types/view.ts";

const view: MedicationView = {
  id: 3,
  name: "Анальгин",
  content: "500 мг",
  unit: "мл",
  recipe: "Sol. № 2",
  atcCode: null,
  atcName: null,
  atcNameEng: null,
  icd10Id: null,
  conditions: [],
};

describe("editTargetFromView", () => {
  it("формирует цель редактора из препарата карты", () => {
    expect(editTargetFromView(view)).toEqual({
      id: 3,
      NAME: "Анальгин",
      UNIT: "мл",
      CONTENT: "500 мг",
      RECIPE: "Sol. № 2",
    });
  });
});

describe("medicationFormFromTarget", () => {
  it("пустая форма для null", () => {
    expect(medicationFormFromTarget(null)).toEqual(emptyMedicationForm());
  });

  it("переносит поля цели", () => {
    expect(medicationFormFromTarget(editTargetFromView(view))).toEqual({
      NAME: "Анальгин",
      UNIT: "мл",
      CONTENT: "500 мг",
      RECIPE: "Sol. № 2",
    });
  });
});

describe("buildMedicationPatch", () => {
  const target = editTargetFromView(view);

  it("пустой патч без изменений", () => {
    expect(buildMedicationPatch(medicationFormFromTarget(target), target)).toEqual({});
  });

  it("включает только изменённые поля", () => {
    const form = { ...medicationFormFromTarget(target), UNIT: "мг" };
    expect(buildMedicationPatch(form, target)).toEqual({ UNIT: "мг" });
  });

  it("очищенное поле сохраняется как null", () => {
    const form = { ...medicationFormFromTarget(target), RECIPE: "  " };
    expect(buildMedicationPatch(form, target)).toEqual({ RECIPE: null });
  });

  it("обрезка пробелов", () => {
    const form = { ...medicationFormFromTarget(target), NAME: "  Новокаин " };
    expect(buildMedicationPatch(form, target)).toEqual({ NAME: "Новокаин" });
  });
});

describe("validateMedicationForm", () => {
  it("требует название", () => {
    expect(validateMedicationForm(emptyMedicationForm())).toBe(
      "Название препарата обязательно",
    );
  });

  it("пропускает заполненную форму", () => {
    expect(
      validateMedicationForm({ NAME: "Тест", UNIT: "", CONTENT: "", RECIPE: "" }),
    ).toBeNull();
  });
});

describe("AtxNode типизация (smoke)", () => {
  it("узел АТХ допускает null-поля", () => {
    const node: AtxNode = {
      ID: 1,
      NAME: null,
      UNIT: null,
      CONTENT: null,
      PARENT_RECID: null,
      LEVEL: 1,
      АТХ: null,
    };
    expect(node.ID).toBe(1);
  });
});
