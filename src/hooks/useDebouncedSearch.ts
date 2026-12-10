// src/hooks/useDebouncedSearch.ts
import { useEffect, useRef, useState } from "react";
import { MIN_SEARCH_LENGTH, SEARCH_DEBOUNCE_MS } from "../lib/constants.ts";

export type DebouncedSearchState<T> = {
  results: T[];
  searching: boolean;
  /** Строка длиннее минимальной — показывать результаты вместо дерева. */
  active: boolean;
};

/**
 * Дебаунс асинхронного поиска + защита от «гонки» ответов.
 * Функция `search` должна быть стабильной (импорт из слоя данных).
 */
export function useDebouncedSearch<T>(
  query: string,
  search: (query: string) => Promise<T[]>,
  options: { minLength?: number; delayMs?: number } = {},
): DebouncedSearchState<T> {
  const { minLength = MIN_SEARCH_LENGTH, delayMs = SEARCH_DEBOUNCE_MS } =
    options;
  const trimmed = query.trim();
  const [results, setResults] = useState<T[]>([]);
  const [searching, setSearching] = useState(false);
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (trimmed.length < minLength) {
      // Сброс результатов отложен в microtask, чтобы не вызывать
      // setState синхронно в теле эффекта.
      void Promise.resolve().then(() => {
        setResults([]);
        setSearching(false);
      });
      return;
    }

    const requestId = ++requestIdRef.current;
    const timer = setTimeout(async () => {
      setSearching(true);
      const data = await search(trimmed);
      if (requestId !== requestIdRef.current) return;
      setResults(data);
      setSearching(false);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [trimmed, minLength, delayMs, search]);

  // Ветка сброса не должна оставлять прошлые результаты при сокращении запроса.
  const active = trimmed.length >= minLength;
  return {
    results: active ? results : [],
    searching: active && searching,
    active,
  };
}
