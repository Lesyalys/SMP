// src/hooks/useTacticsDrafts.test.ts
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useTacticsDrafts } from "./useTacticsDrafts.ts";
import type { DiagnosisTactic } from "../types/db.ts";

const tactics: DiagnosisTactic[] = [
  { linkId: 1, tactikId: 10, text: "Госпитализация", priority: null },
];

describe("useTacticsDrafts", () => {
  it("инициализирует черновики из тактик", () => {
    const { result } = renderHook(() => useTacticsDrafts(tactics));
    expect(result.current.drafts.drafts[1].text).toBe("Госпитализация");
  });

  it("правит и переключает удаление тактики", () => {
    const { result } = renderHook(() => useTacticsDrafts(tactics));

    act(() => result.current.actions.setText(1, "Наблюдение"));
    expect(result.current.drafts.drafts[1].text).toBe("Наблюдение");

    act(() => result.current.actions.toggleDelete(1));
    expect(result.current.drafts.deletedTactics).toContain(1);
  });

  it("работает с новыми тактиками", () => {
    const { result } = renderHook(() => useTacticsDrafts(tactics));

    act(() => result.current.actions.add());
    const tempId = result.current.drafts.newTactics[0].tempId;

    act(() => result.current.actions.updateNew(tempId, "Новая"));
    expect(result.current.drafts.newTactics[0].text).toBe("Новая");

    act(() => result.current.actions.removeNew(tempId));
    expect(result.current.drafts.newTactics).toHaveLength(0);
  });

  it("reset и clear", () => {
    const { result } = renderHook(() => useTacticsDrafts(tactics));

    act(() => result.current.actions.add());
    act(() => result.current.actions.reset());
    expect(result.current.drafts.newTactics).toHaveLength(0);

    act(() => result.current.actions.clear());
    expect(result.current.drafts.drafts).toEqual({});
  });
});
