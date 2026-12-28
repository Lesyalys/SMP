// src/lib/dose.test.ts
import { describe, expect, it } from "vitest";
import {
  calcDose,
  doseModeLabel,
  isWeightDose,
  parseWeight,
  resolveDose,
} from "./dose.ts";

describe("isWeightDose", () => {
  it("только ампулы считаются по весу", () => {
    expect(isWeightDose("амп")).toBe(true);
    expect(isWeightDose(" Амп. ")).toBe(true);
  });

  it("остальные формы и пустое значение — статическая доза", () => {
    expect(isWeightDose("таб")).toBe(false);
    expect(isWeightDose("супп")).toBe(false);
    expect(isWeightDose("фл")).toBe(false);
    expect(isWeightDose("аэр")).toBe(false);
    expect(isWeightDose(null)).toBe(false);
    expect(isWeightDose(undefined)).toBe(false);
  });
});

describe("resolveDose", () => {
  it("для ампул умножает дозу на вес", () => {
    expect(resolveDose(2, 70, "амп")).toBe(140);
  });

  it("для таблеток и других форм возвращает статическую дозу", () => {
    expect(resolveDose(1, 70, "таб")).toBe(1);
    expect(resolveDose(1, 3, "таб")).toBe(1);
    expect(resolveDose(2, 70, "супп")).toBe(2);
    expect(resolveDose(0.5, 70, null)).toBe(0.5);
  });

  it("возвращает null без дозы", () => {
    expect(resolveDose(null, 70, "таб")).toBeNull();
    expect(resolveDose(null, 70, "амп")).toBeNull();
  });
});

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
