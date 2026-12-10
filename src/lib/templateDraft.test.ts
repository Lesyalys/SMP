// src/lib/templateDraft.test.ts
import { describe, expect, it } from "vitest";
import {
  buildTemplatePatch,
  emptyTemplateDraft,
  isPatchEmpty,
  TEMPLATE_FIELDS,
  templateFields,
  templateToDraft,
} from "./templateDraft.ts";
import type { DiseaseTemplateFull } from "../types/db.ts";

const template: DiseaseTemplateFull = {
  ID: 1,
  COMPLAINTS: "Головная боль",
  ANAMNESIS: "Постепенное начало",
  OBJECTIVELY: "Состояние средней тяжести",
  LOCAL_STATUS: null,
};

describe("templateToDraft", () => {
  it("переносит поля шаблона", () => {
    expect(templateToDraft(template)).toEqual({
      COMPLAINTS: "Головная боль",
      ANAMNESIS: "Постепенное начало",
      OBJECTIVELY: "Состояние средней тяжести",
      LOCAL_STATUS: "",
    });
  });

  it("пустой черновик для null", () => {
    expect(templateToDraft(null)).toEqual(emptyTemplateDraft);
  });
});

describe("templateFields", () => {
  it("переводит шаблон в плоское представление", () => {
    expect(templateFields(template)).toEqual({
      complaints: "Головная боль",
      anamnesis: "Постепенное начало",
      objectively: "Состояние средней тяжести",
      localStatus: "",
    });
  });
});

describe("buildTemplatePatch", () => {
  it("содержит только изменённые поля", () => {
    const draft = { ...templateToDraft(template), COMPLAINTS: "Мигрень" };
    expect(buildTemplatePatch(draft, template)).toEqual({
      COMPLAINTS: "Мигрень",
    });
  });

  it("пустой патч без изменений", () => {
    expect(buildTemplatePatch(templateToDraft(template), template)).toEqual({});
  });

  it("сохраняет очистку поля (null → строка)", () => {
    const draft = { ...templateToDraft(template), LOCAL_STATUS: "Обезвожен" };
    expect(buildTemplatePatch(draft, template)).toEqual({
      LOCAL_STATUS: "Обезвожен",
    });
  });
});

describe("isPatchEmpty", () => {
  it("определяет пустой патч", () => {
    expect(isPatchEmpty({})).toBe(true);
    expect(isPatchEmpty({ COMPLAINTS: "x" })).toBe(false);
  });
});

describe("TEMPLATE_FIELDS", () => {
  it("содержит четыре общих поля", () => {
    expect(TEMPLATE_FIELDS).toHaveLength(4);
    expect(TEMPLATE_FIELDS.map((f) => f.draftKey)).toEqual([
      "COMPLAINTS",
      "ANAMNESIS",
      "OBJECTIVELY",
      "LOCAL_STATUS",
    ]);
  });
});
