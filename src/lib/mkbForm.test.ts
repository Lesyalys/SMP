// src/lib/mkbForm.test.ts
import { describe, expect, it } from "vitest";
import {
  affectedParentId,
  emptyNodeForm,
  nodeFormFromItem,
  nodeFormToCreatePayload,
  nodeFormToPatch,
  validateNodeForm,
} from "./mkbForm.ts";
import type { Icd10Item } from "../types/db.ts";

const item: Icd10Item = {
  ID: 5,
  MKB_CODE: "I10",
  MKB_NAME: "Гипертензия",
  ID_PARENT: "2",
  REC_CODE: "09.01",
};

describe("emptyNodeForm", () => {
  it("пустая форма", () => {
    expect(emptyNodeForm()).toEqual({
      MKB_CODE: "",
      MKB_NAME: "",
      REC_CODE: "",
    });
  });
});

describe("nodeFormFromItem", () => {
  it("заполняет форму из узла", () => {
    expect(nodeFormFromItem(item)).toEqual({
      MKB_CODE: "I10",
      MKB_NAME: "Гипертензия",
      REC_CODE: "09.01",
    });
  });
});

describe("validateNodeForm", () => {
  it("требует код и название по умолчанию", () => {
    expect(validateNodeForm(emptyNodeForm())).toBe(
      "Код и название обязательны",
    );
  });

  it("пропускает заполненную форму", () => {
    expect(
      validateNodeForm({
        MKB_CODE: "I10",
        MKB_NAME: "Гипертензия",
        REC_CODE: "",
      }),
    ).toBeNull();
  });

  it("не проверяет при required=false", () => {
    expect(validateNodeForm(emptyNodeForm(), { required: false })).toBeNull();
  });
});

describe("nodeFormToCreatePayload", () => {
  it("передаёт родителя и пустой REC_CODE как undefined", () => {
    expect(
      nodeFormToCreatePayload(
        { MKB_CODE: "I10", MKB_NAME: "Гипертензия", REC_CODE: "" },
        3,
      ),
    ).toEqual({
      parentId: 3,
      MKB_CODE: "I10",
      MKB_NAME: "Гипертензия",
      REC_CODE: undefined,
    });
  });
});

describe("nodeFormToPatch", () => {
  it("возвращает все поля", () => {
    expect(
      nodeFormToPatch({ MKB_CODE: "I10", MKB_NAME: "А", REC_CODE: "09" }),
    ).toEqual({ MKB_CODE: "I10", MKB_NAME: "А", REC_CODE: "09" });
  });
});

describe("affectedParentId", () => {
  it("для правки — родитель узла", () => {
    expect(affectedParentId(item, null)).toBe(2);
  });

  it("для создания — ID родителя или null", () => {
    expect(affectedParentId(null, item)).toBe(5);
    expect(affectedParentId(null, null)).toBeNull();
  });
});