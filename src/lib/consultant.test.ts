// src/lib/consultant.test.ts
import { describe, expect, it } from "vitest";
import { toIcd10Item } from "./consultant.ts";
import type { ConsultantResult } from "../types/db.ts";

const result: ConsultantResult = {
  templateId: 1,
  similarity: 0.74,
  complaints: "Боль в горле",
  anamnesis: null,
  objectively: null,
  localStatus: null,
  mkbCode: "J03.9",
  mkbName: "Острый тонзиллит неуточненный",
  icd10Id: 4256,
  idParent: "4200",
  recCode: "09.02",
};

describe("toIcd10Item", () => {
  it("собирает узел ICD10 из результата поиска", () => {
    expect(toIcd10Item(result)).toEqual({
      ID: 4256,
      MKB_CODE: "J03.9",
      MKB_NAME: "Острый тонзиллит неуточненный",
      ID_PARENT: "4200",
      REC_CODE: "09.02",
    });
  });

  it("подставляет пустые значения вместо отсутствующих полей", () => {
    expect(
      toIcd10Item({
        ...result,
        mkbCode: null,
        mkbName: null,
        idParent: null,
        recCode: "",
      }),
    ).toEqual({
      ID: 4256,
      MKB_CODE: "",
      MKB_NAME: "",
      ID_PARENT: null,
      REC_CODE: "",
    });
  });

  it("не собирает узел без кода ICD10", () => {
    expect(toIcd10Item({ ...result, icd10Id: null })).toBeNull();
  });
});