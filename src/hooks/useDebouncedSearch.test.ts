// src/hooks/useDebouncedSearch.test.ts
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDebouncedSearch } from "./useDebouncedSearch.ts";

describe("useDebouncedSearch", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("не ищет при коротком запросе", async () => {
    const search = vi.fn().mockResolvedValue([]);
    const { result } = renderHook(() => useDebouncedSearch("a", search));

    await act(async () => {
      vi.advanceTimersByTime(500);
    });

    expect(search).not.toHaveBeenCalled();
    expect(result.current.active).toBe(false);
  });

  it("ищет после дебаунса и отдаёт результаты", async () => {
    const search = vi.fn().mockResolvedValue(["x"]);
    const { result } = renderHook(() => useDebouncedSearch("аб", search));

    expect(result.current.active).toBe(true);

    await act(async () => {
      vi.advanceTimersByTime(300);
    });

    expect(search).toHaveBeenCalledWith("аб");
    expect(result.current.results).toEqual(["x"]);
    expect(result.current.searching).toBe(false);
  });

  it("игнорирует устаревший ответ (защита от гонки)", async () => {
    let resolveFirst: (v: string[]) => void;
    let resolveSecond: (v: string[]) => void;

    const search = vi
      .fn()
      .mockImplementationOnce(
        () => new Promise<string[]>((resolve) => (resolveFirst = resolve)),
      )
      .mockImplementationOnce(
        () => new Promise<string[]>((resolve) => (resolveSecond = resolve)),
      );

    const { result, rerender } = renderHook(
      ({ query }) => useDebouncedSearch(query, search),
      { initialProps: { query: "аб" } },
    );

    // Первый запрос «аб» отправлен и его промис ещё не завершился.
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    expect(search).toHaveBeenLastCalledWith("аб");

    // Пользователь поменял запрос — «аб» становится устаревшим.
    rerender({ query: "ав" });

    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    expect(search).toHaveBeenLastCalledWith("ав");

    // Устаревший ответ приходит ПОЗЖЕ нового — должен быть проигнорирован.
    await act(async () => {
      resolveFirst(["старый"]);
    });
    expect(result.current.results).toEqual([]);

    await act(async () => {
      resolveSecond(["новый"]);
    });
    expect(result.current.results).toEqual(["новый"]);
  });

  it("поддерживает свои minLength и delayMs", async () => {
    const search = vi.fn().mockResolvedValue(["r"]);
    const { result } = renderHook(() =>
      useDebouncedSearch("ab", search, { minLength: 3, delayMs: 50 }),
    );

    expect(result.current.active).toBe(false);

    await act(async () => {
      vi.advanceTimersByTime(100);
    });

    expect(search).not.toHaveBeenCalled();
  });
});
