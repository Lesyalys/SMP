// src/lib/normalize.test.ts
import { describe, expect, it } from "vitest";
import { first, flattenConditions, toMedicationView } from "./normalize.ts";
import type { AtxItem, MedicationWithCondition } from "../types/db.ts";

const atx: AtxItem = {
  RECID: 1,
  ATC_CODE: "N02BE01",
  ATC_NAME: "Парацетамол",
  ATC_NAME_ENG: "Paracetamol",
};

function dbMed(): MedicationWithCondition {
  return {
    med: {
      ID: 10,
      NAME: "Панадол",
      UNIT: "таб",
      CONTENT: "500 мг",
      RECIPE: null,
      АТХ: atx,
      _icd10Id: 7,
    },
    conditions: [
      {
        ID: 100,
        LINK_ID: 200,
        ROUTES: "внутрь",
        CONDITION: "При боли",
        DOSE_A: 1,
        DOSE_C: null,
        PRIORITY: "1",
        TACTIK_TEXT: null,
      },
    ],
  };
}

describe("first", () => {
  it("возвращает единственный объект", () => {
    expect(first(atx)).toEqual(atx);
  });

  it("берёт первый элемент массива", () => {
    expect(first([atx])).toEqual(atx);
  });

  it("null для пустого значения", () => {
    expect(first(null)).toBeNull();
    expect(first([])).toBeNull();
  });
});

describe("toMedicationView", () => {
  it("переводит препарат БД в плоскую модель", () => {
    const view = toMedicationView(dbMed());
    expect(view.id).toBe(10);
    expect(view.name).toBe("Панадол");
    expect(view.icd10Id).toBe(7);
    expect(view.atcCode).toBe("N02BE01");
    expect(view.conditions[0]).toEqual({
      id: 100,
      linkId: 200,
      condition: "При боли",
      routes: "внутрь",
      doseA: 1,
      doseC: null,
      priority: "1",
    });
  });

  it("поддерживает АТХ в виде массива (PostgREST join)", () => {
    const med = dbMed();
    // PostgREST может вернуть related-запись массивом.
    med.med.АТХ = [atx] as unknown as AtxItem;
    expect(toMedicationView(med).atcName).toBe("Парацетамол");
  });

  it("null-поля АТХ", () => {
    const med = dbMed();
    med.med.АТХ = null;
    expect(toMedicationView(med).atcCode).toBeNull();
  });
});

describe("flattenConditions", () => {
  it("нормализует список", () => {
    expect(flattenConditions([dbMed()])).toHaveLength(1);
  });

  it("пустой список для null", () => {
    expect(flattenConditions(null)).toEqual([]);
  });
});
