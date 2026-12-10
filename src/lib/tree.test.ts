// src/lib/tree.test.ts
import { describe, expect, it } from "vitest";
import {
  ROOT_KEY,
  filterRootsWithChildren,
  isKnownLeaf,
  nodeDepthClass,
  parentNodeId,
  withChildren,
  type TreeNodes,
} from "./tree.ts";
import type { Icd10Item } from "../types/db.ts";

function node(
  id: number,
  code: string,
  parent: string | null = null,
): Icd10Item {
  return {
    ID: id,
    MKB_CODE: code,
    MKB_NAME: `Код ${code}`,
    ID_PARENT: parent,
    REC_CODE: String(id).padStart(2, "0"),
  };
}

describe("withChildren", () => {
  it("возвращает новый кэш, не мутируя исходный", () => {
    const source: TreeNodes = { [ROOT_KEY]: [node(1, "A")] };
    const next = withChildren(source, 5, [node(2, "B")]);
    expect(next).not.toBe(source);
    expect(next["5"]).toHaveLength(1);
    expect(source["5"]).toBeUndefined();
  });
});

describe("filterRootsWithChildren", () => {
  it("оставляет корни с детьми", () => {
    const roots = [node(1, "A"), node(2, "B")];
    expect(filterRootsWithChildren(roots, new Set([1]))).toEqual([roots[0]]);
  });

  it("оставляет разрешённый одиночный лист Z51.9", () => {
    const roots = [node(1, "A"), node(9, "Z51.9")];
    expect(filterRootsWithChildren(roots, new Set()).map((r) => r.ID)).toEqual([
      9,
    ]);
  });
});

describe("isKnownLeaf", () => {
  it("ложь, пока родители не загружены", () => {
    expect(isKnownLeaf(1, false, new Set())).toBe(false);
  });

  it("лист — ID отсутствует среди родителей после загрузки", () => {
    expect(isKnownLeaf(1, true, new Set([2]))).toBe(true);
    expect(isKnownLeaf(2, true, new Set([2]))).toBe(false);
  });
});

describe("parentNodeId", () => {
  it("приводит строковый ID_PARENT к числу", () => {
    expect(parentNodeId({ ID_PARENT: "12" })).toBe(12);
  });

  it("null для корня", () => {
    expect(parentNodeId({ ID_PARENT: null })).toBeNull();
  });
});

describe("nodeDepthClass", () => {
  it("ограничивает глубину пятью", () => {
    expect(nodeDepthClass(0)).toBe("call-card__node--depth-0");
    expect(nodeDepthClass(9)).toBe("call-card__node--depth-5");
    expect(nodeDepthClass(-3)).toBe("call-card__node--depth-0");
  });
});
