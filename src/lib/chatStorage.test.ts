// src/lib/chatStorage.test.ts
import { beforeEach, describe, expect, it } from "vitest";
import {
  CHAT_STORAGE_KEY,
  clearChatMessages,
  loadChatMessages,
  saveChatMessages,
} from "./chatStorage.ts";
import type { ChatMessage } from "../types/chat.ts";

const messages: ChatMessage[] = [
  {
    id: "user-1",
    role: "user",
    text: "боль в горле",
    createdAt: "2026-01-01T10:00:00.000Z",
    results: [],
  },
  {
    id: "assistant-1",
    role: "assistant",
    text: "Найдено совпадений: 1",
    createdAt: "2026-01-01T10:00:02.000Z",
    results: [
      {
        templateId: 1,
        similarity: 0.74,
        complaints: "Боль в горле",
        anamnesis: null,
        objectively: null,
        localStatus: null,
        mkbCode: "J03.9",
        mkbName: "Острый тонзиллит",
        icd10Id: 4256,
        idParent: "4253",
        recCode: "1001J039",
      },
    ],
  },
];

beforeEach(() => {
  clearChatMessages();
});

describe("chatStorage", () => {
  it("возвращает пустой список, если диалога нет", () => {
    expect(loadChatMessages()).toEqual([]);
  });

  it("сохраняет и восстанавливает диалог вместе с картами", () => {
    saveChatMessages(messages);
    expect(loadChatMessages()).toEqual(messages);
    expect(sessionStorage.getItem(CHAT_STORAGE_KEY)).toBeTruthy();
  });

  it("удаляет запись при пустом диалоге", () => {
    saveChatMessages(messages);
    saveChatMessages([]);
    expect(sessionStorage.getItem(CHAT_STORAGE_KEY)).toBeNull();
    expect(loadChatMessages()).toEqual([]);
  });

  it("отбрасывает повреждённые данные", () => {
    sessionStorage.setItem(CHAT_STORAGE_KEY, "не json");
    expect(loadChatMessages()).toEqual([]);

    sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify({ text: 1 }));
    expect(loadChatMessages()).toEqual([]);

    sessionStorage.setItem(
      CHAT_STORAGE_KEY,
      JSON.stringify([{ id: "user-1", role: "robot" }]),
    );
    expect(loadChatMessages()).toEqual([]);
  });
});