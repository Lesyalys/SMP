// src/lib/chat.test.ts
import { describe, expect, it } from "vitest";
import {
  ASSISTANT_ERROR_TEXT,
  createAssistantMessage,
  createUserMessage,
  isAssistantQueryValid,
} from "./chat.ts";
import type { ConsultantResult } from "../types/db.ts";

const result: ConsultantResult = {
  templateId: 45,
  similarity: 0.82,
  complaints: "Боль в горле",
  anamnesis: null,
  objectively: null,
  localStatus: null,
  mkbCode: "J03.9",
  mkbName: "Острый тонзиллит",
  icd10Id: 12,
  idParent: "10",
  recCode: "01.02",
};

describe("isAssistantQueryValid", () => {
  it("отклоняет пустую строку и короткий ввод", () => {
    expect(isAssistantQueryValid("")).toBe(false);
    expect(isAssistantQueryValid("  ab ")).toBe(false);
  });

  it("принимает запрос из минимальной длины", () => {
    expect(isAssistantQueryValid("горло")).toBe(true);
  });
});

describe("createUserMessage", () => {
  it("обрезает пробелы по краям", () => {
    const message = createUserMessage("  боль в горле  ");
    expect(message.text).toBe("боль в горле");
    expect(message.role).toBe("user");
    expect(message.results).toEqual([]);
  });
});

describe("createAssistantMessage", () => {
  it("берёт текст и найденные карты", () => {
    const message = createAssistantMessage({
      text: "  Найдено  ",
      results: [result],
    });
    expect(message.role).toBe("assistant");
    expect(message.text).toBe("Найдено");
    expect(message.results).toEqual([result]);
    expect(message.failed).toBeUndefined();
  });

  it("помечает ошибку запроса", () => {
    const message = createAssistantMessage({ error: "таймаут", results: [] });
    expect(message.text).toBe("таймаут");
    expect(message.failed).toBe(true);
  });

  it("использует текст ошибки по умолчанию", () => {
    const message = createAssistantMessage({ error: "", results: [] });
    expect(message.text).toBe(ASSISTANT_ERROR_TEXT);
  });
});
