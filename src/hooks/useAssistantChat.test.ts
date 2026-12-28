// src/hooks/useAssistantChat.test.ts
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAssistantChat } from "./useAssistantChat.ts";
import { CHAT_STORAGE_KEY } from "../lib/chatStorage.ts";

const state = vi.hoisted(() => ({ ask: vi.fn() }));

vi.mock("../DB/assistant.ts", () => ({
  askAssistant: (query: string) => state.ask(query),
}));

beforeEach(() => {
  state.ask.mockReset();
  sessionStorage.clear();
});

describe("useAssistantChat", () => {
  it("восстанавливает диалог после сохранения", async () => {
    state.ask.mockResolvedValue({
      text: "Найдено совпадений: 1",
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
    });

    const first = renderHook(() => useAssistantChat());
    await act(async () => {
      await first.result.current.send("боль в горле");
    });
    expect(first.result.current.messages).toHaveLength(2);
    expect(sessionStorage.getItem(CHAT_STORAGE_KEY)).toBeTruthy();

    // Экран ассистента размонтируется при переходе к карте.
    first.unmount();

    const second = renderHook(() => useAssistantChat());
    expect(second.result.current.messages).toHaveLength(2);
    expect(second.result.current.messages[1].results).toHaveLength(1);
  });

  it("новый диалог очищает хранилище", async () => {
    const { result } = renderHook(() => useAssistantChat());
    state.ask.mockResolvedValue({ text: "Найдено: 0", results: [] });

    await act(async () => {
      await result.current.send("боль в горле");
    });
    expect(result.current.messages).toHaveLength(2);

    act(() => result.current.reset());
    expect(result.current.messages).toEqual([]);
    expect(sessionStorage.getItem(CHAT_STORAGE_KEY)).toBeNull();
  });
});