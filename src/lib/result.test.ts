// src/lib/result.test.ts
import { describe, expect, it } from "vitest";
import { firstError, OK, toResult } from "./result.ts";

describe("toResult", () => {
  it("успех → OK", () => {
    expect(toResult(true)).toEqual(OK);
  });

  it("неудача → ошибка по умолчанию", () => {
    expect(toResult(false)).toEqual({
      ok: false,
      error: "Операция не выполнена",
    });
  });

  it("неудача → свой текст ошибки", () => {
    expect(toResult(false, "Нет связи")).toEqual({
      ok: false,
      error: "Нет связи",
    });
  });
});

describe("firstError", () => {
  it("возвращает первую ошибку", () => {
    const results = [OK, { ok: false, error: "A" }, { ok: false, error: "B" }];
    expect(firstError(results)).toEqual({ ok: false, error: "A" });
  });

  it("OK, если ошибок нет", () => {
    expect(firstError([OK, OK])).toEqual(OK);
    expect(firstError([])).toEqual(OK);
  });
});
