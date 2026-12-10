// src/lib/recipe.test.ts
import { describe, expect, it } from "vitest";
import {
  formatDiagnosis,
  medicationsWithRecipe,
  parseAmountFromRecipe,
} from "./recipe.ts";
import type { MedicationView } from "../types/view.ts";

function med(overrides: Partial<MedicationView>): MedicationView {
  return {
    id: 1,
    name: "Тест",
    content: null,
    unit: null,
    recipe: null,
    atcCode: null,
    atcName: null,
    atcNameEng: null,
    icd10Id: null,
    conditions: [],
    ...overrides,
  };
}

describe("parseAmountFromRecipe", () => {
  it("достаёт количество после знака №", () => {
    expect(parseAmountFromRecipe("Sol. 2 ml № 2")).toBe("2");
  });

  it("достаёт количество из «амп/таб/шт»", () => {
    expect(parseAmountFromRecipe("3 амп")).toBe("3");
    expect(parseAmountFromRecipe("2 таб")).toBe("2");
  });

  it("null без числа или без рецепта", () => {
    expect(parseAmountFromRecipe("Sol. 2 ml")).toBeNull();
    expect(parseAmountFromRecipe(null)).toBeNull();
    expect(parseAmountFromRecipe("")).toBeNull();
  });
});

describe("medicationsWithRecipe", () => {
  it("оставляет только препараты с непустым рецептом", () => {
    const list = [
      med({ id: 1, recipe: "Sol. № 1" }),
      med({ id: 2, recipe: "   " }),
      med({ id: 3, recipe: null }),
    ];
    expect(medicationsWithRecipe(list).map((m) => m.id)).toEqual([1]);
  });
});

describe("formatDiagnosis", () => {
  it("склеивает код и название", () => {
    expect(formatDiagnosis("I10", "Гипертензия")).toBe("I10 — Гипертензия");
  });

  it("возвращает только код или только название", () => {
    expect(formatDiagnosis("I10", null)).toBe("I10");
    expect(formatDiagnosis("", "Гипертензия")).toBe("Гипертензия");
  });

  it("пустая строка, если нет данных", () => {
    expect(formatDiagnosis(null, undefined)).toBe("");
  });
});