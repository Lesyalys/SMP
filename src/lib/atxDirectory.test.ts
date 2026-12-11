// src/lib/atxDirectory.test.ts
import { describe, expect, it } from "vitest";
import {
  atxDosageLabel,
  countAtxMedications,
  filterAtxItems,
  groupAtxItems,
  matchesAtxQuery,
  normalizeAtxQuery,
} from "./atxDirectory.ts";
import type { AtxAmbulanceFull, AtxItem } from "../types/db.ts";

const mnn: AtxItem = {
  RECID: 7,
  ATC_CODE: "N02BE01",
  ATC_NAME: "Парацетамол",
  ATC_NAME_ENG: "Paracetamol",
};

function row(overrides: Partial<AtxAmbulanceFull>): AtxAmbulanceFull {
  return {
    ID: 1,
    NAME: null,
    UNIT: null,
    CONTENT: null,
    RECIPE: null,
    ATX_ID: null,
    PARENT_RECID: null,
    LEVEL: 2,
    АТХ: null,
    RECOMMENDATIONS: null,
    ...overrides,
  };
}

const group1 = row({ ID: 100, NAME: "Анальгетики", LEVEL: 1 });
const group2 = row({ ID: 200, NAME: "Спазмолитики", LEVEL: 1 });
const leaf1 = row({
  ID: 1,
  NAME: "Панадол",
  UNIT: "таб",
  CONTENT: "500 мг",
  PARENT_RECID: 100,
  ATX_ID: 7,
  АТХ: mnn,
});
const leaf2 = row({
  ID: 2,
  NAME: "Анальгин",
  UNIT: "мл",
  CONTENT: "50%",
  RECIPE: "Sol. № 2",
  PARENT_RECID: 100,
});
const orphan = row({ ID: 3, NAME: "Без родителя", PARENT_RECID: null });

describe("normalizeAtxQuery", () => {
  it("обрезает и приводит к нижнему регистру", () => {
    expect(normalizeAtxQuery("  ПаНаДоЛ ")).toBe("панадол");
  });
});

describe("matchesAtxQuery", () => {
  it("пустой запрос совпадает со всем", () => {
    expect(matchesAtxQuery(leaf1, "   ")).toBe(true);
  });

  it("ищет по названию без учёта регистра", () => {
    expect(matchesAtxQuery(leaf1, "панадол")).toBe(true);
    expect(matchesAtxQuery(leaf1, "анальгин")).toBe(false);
  });

  it("ищет по коду и названию МНН", () => {
    expect(matchesAtxQuery(leaf1, "n02be01")).toBe(true);
    expect(matchesAtxQuery(leaf1, "парацетамол")).toBe(true);
    expect(matchesAtxQuery(leaf1, "paracetamol")).toBe(true);
  });

  it("ищет по содержимому и рецепту", () => {
    expect(matchesAtxQuery(leaf1, "500")).toBe(true);
    expect(matchesAtxQuery(leaf2, "sol.")).toBe(true);
  });
});

describe("filterAtxItems", () => {
  it("без запроса возвращает тот же массив", () => {
    const items = [group1, leaf1];
    expect(filterAtxItems(items, "")).toBe(items);
  });

  it("фильтрует строки по запросу", () => {
    const items = [group1, group2, leaf1, leaf2];
    expect(filterAtxItems(items, "анальгин").map((i) => i.ID)).toEqual([2]);
  });
});

describe("groupAtxItems", () => {
  it("раскладывает препараты по группам", () => {
    const blocks = groupAtxItems([group1, group2, leaf1, leaf2]);
    expect(blocks).toHaveLength(2);
    expect(blocks[0].group?.ID).toBe(100);
    expect(blocks[0].items.map((i) => i.ID)).toEqual([1, 2]);
    expect(blocks[1].items).toEqual([]);
  });

  it("препараты без родителя попадают в отдельный блок", () => {
    const blocks = groupAtxItems([group1, orphan]);
    const last = blocks[blocks.length - 1];
    expect(last.group).toBeNull();
    expect(last.items.map((i) => i.ID)).toEqual([3]);
  });

  it("препараты без группы не теряются", () => {
    const blocks = groupAtxItems([leaf1]);
    expect(blocks).toHaveLength(1);
    expect(blocks[0].group).toBeNull();
    expect(blocks[0].items).toHaveLength(1);
  });

  it("не создаёт блок без группы, если сирот нет", () => {
    const blocks = groupAtxItems([group1, leaf1]);
    expect(blocks.some((b) => b.group === null)).toBe(false);
  });
});

describe("countAtxMedications", () => {
  it("считает только препараты (LEVEL 2)", () => {
    expect(countAtxMedications([group1, group2, leaf1, leaf2])).toBe(2);
  });

  it("строки без LEVEL считаются препаратами", () => {
    expect(countAtxMedications([row({ ID: 5, LEVEL: null })])).toBe(1);
  });
});

describe("atxDosageLabel", () => {
  it("склеивает единицу и содержимое", () => {
    expect(atxDosageLabel(leaf1)).toBe("таб · 500 мг");
  });

  it("оставляет только одно значение", () => {
    expect(atxDosageLabel(row({ ID: 9, UNIT: "мл" }))).toBe("мл");
  });

  it("пустая строка без данных", () => {
    expect(atxDosageLabel(row({ ID: 9 }))).toBe("");
  });
});
