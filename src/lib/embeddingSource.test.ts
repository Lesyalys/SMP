// src/lib/embeddingSource.test.ts
import { describe, expect, it } from "vitest";
import {
  buildEmbeddingSourceText,
  hasEmbeddingSource,
} from "./embeddingSource.ts";

const template = {
  COMPLAINTS: "Боль в горле",
  ANAMNESIS: "Заболел вчера",
  OBJECTIVELY: null,
  LOCAL_STATUS: "  ",
};

describe("buildEmbeddingSourceText", () => {
  it("склеивает непустые поля через пустую строку", () => {
    expect(buildEmbeddingSourceText(template)).toBe(
      "Боль в горле\n\nЗаболел вчера",
    );
  });

  it("обрезает пробелы по краям полей", () => {
    expect(
      buildEmbeddingSourceText({
        COMPLAINTS: "  Боль  ",
        ANAMNESIS: null,
        OBJECTIVELY: null,
        LOCAL_STATUS: null,
      }),
    ).toBe("Боль");
  });

  it("возвращает пустую строку для пустого шаблона", () => {
    expect(
      buildEmbeddingSourceText({
        COMPLAINTS: "",
        ANAMNESIS: null,
        OBJECTIVELY: null,
        LOCAL_STATUS: null,
      }),
    ).toBe("");
  });
});

describe("hasEmbeddingSource", () => {
  it("истинно при наличии хотя бы одного поля", () => {
    expect(hasEmbeddingSource(template)).toBe(true);
  });

  it("ложно для пустого шаблона", () => {
    expect(hasEmbeddingSource({})).toBe(false);
  });
});