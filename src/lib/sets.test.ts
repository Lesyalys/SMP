// src/lib/sets.test.ts
import { describe, expect, it } from "vitest";
import {
  addToSet,
  removeFromSet,
  toggleInArray,
  toggleInSet,
} from "./sets.ts";

describe("addToSet / removeFromSet", () => {
  it("возвращает тот же набор, если значение уже есть", () => {
    const source = new Set([1, 2]);
    expect(addToSet(source, 2)).toBe(source);
  });

  it("создаёт новый набор при добавлении", () => {
    const source = new Set([1]);
    const next = addToSet(source, 2);
    expect(next).not.toBe(source);
    expect([...next]).toEqual([1, 2]);
    expect(source.has(2)).toBe(false);
  });

  it("не мутирует исходный набор при удалении", () => {
    const source = new Set([1, 2]);
    const next = removeFromSet(source, 1);
    expect(next).not.toBe(source);
    expect(source.has(1)).toBe(true);
    expect(next.has(1)).toBe(false);
  });

  it("возвращает тот же набор при удалении отсутствующего значения", () => {
    const source = new Set([1]);
    expect(removeFromSet(source, 9)).toBe(source);
  });
});

describe("toggleInSet", () => {
  it("добавляет и убирает значение", () => {
    const source = new Set<number>();
    const added = toggleInSet(source, 5);
    expect(added.has(5)).toBe(true);
    expect(toggleInSet(added, 5).has(5)).toBe(false);
  });
});

describe("toggleInArray", () => {
  it("переключает элемент массива", () => {
    expect(toggleInArray([1, 2], 3)).toEqual([1, 2, 3]);
    expect(toggleInArray([1, 2, 3], 2)).toEqual([1, 3]);
  });
});
