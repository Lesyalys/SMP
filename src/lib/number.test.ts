// src/lib/number.test.ts
import { describe, expect, it } from "vitest";
import { numberToInput, parseId, parseOptionalNumber } from "./number.ts";

describe("parseOptionalNumber", () => {
  it("парсит числа и принимает запятую", () => {
    expect(parseOptionalNumber("12")).toBe(12);
    expect(parseOptionalNumber("1,5")).toBe(1.5);
  });

  it("возвращает null для пустой/некорректной строки", () => {
    expect(parseOptionalNumber("")).toBeNull();
    expect(parseOptionalNumber("   ")).toBeNull();
    expect(parseOptionalNumber("abc")).toBeNull();
  });
});

describe("numberToInput", () => {
  it("приводит число к строке поля", () => {
    expect(numberToInput(0)).toBe("0");
    expect(numberToInput(2.5)).toBe("2.5");
  });

  it("пустая строка для null", () => {
    expect(numberToInput(null)).toBe("");
  });
});

describe("parseId", () => {
  it("приводит строковый ID к числу", () => {
    expect(parseId("42")).toBe(42);
    expect(parseId(7)).toBe(7);
  });

  it("возвращает null для пустых и нечисловых значений", () => {
    expect(parseId(null)).toBeNull();
    expect(parseId("")).toBeNull();
    expect(parseId("abc")).toBeNull();
    expect(parseId("1.5")).toBeNull();
  });
});
