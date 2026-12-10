// src/lib/dose.test.ts
import { describe, expect, it } from "vitest";
import { calcDose, doseModeLabel, parseWeight } from "./dose.ts";

describe("calcDose", () => {
  it("умножает базовую дозу на вес", () => {
    expect(calcDose(0.5, 70)).toBe(35);
  });

  it("округляет результат до двух знаков", () => {
    expect(calcDose(0.005, 3.3)).toBe(0.02);
  });

  it("возвращает null без дозы", () => {
    expect(calcDose(null, 70)).toBeNull();
  });

  it("возвращает null при некорректном весе", () => {
    expect(calcDose(1, 0)).toBeNull();
    expect(calcDose(1, -5)).toBeNull();
    expect(calcDose(1, Number.NaN)).toBeNull();
  });
});

describe("parseWeight", () => {
  it("читает целые и дробные значения", () => {
    expect(parseWeight("70")).toBe(70);
    expect(parseWeight("72.5")).toBe(72.5);
  });

  it("принимает запятую как разделитель", () => {
    expect(parseWeight("23,4")).toBe(23.4);
  });

  it("возвращает 0 для некорректного ввода", () => {
    expect(parseWeight("")).toBe(0);
    expect(parseWeight("abc")).toBe(0);
    expect(parseWeight("-3")).toBe(0);
  });
});

describe("doseModeLabel", () => {
  it("подписывает режимы расчёта", () => {
    expect(doseModeLabel("adult")).toBe("Взрослый");
    expect(doseModeLabel("child")).toBe("Ребёнок");
  });
});
