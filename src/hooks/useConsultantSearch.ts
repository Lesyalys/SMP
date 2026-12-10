// src/hooks/useConsultantSearch.ts
import { useCallback, useState } from "react";
import { findTemplates } from "../DB/consultant.ts";
import { MIN_CONSULTANT_LENGTH } from "../lib/constants.ts";
import type { ConsultantResult } from "../types/db.ts";

/** Состояние семантического подбора карт через AI-консультанта. */
export function useConsultantSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ConsultantResult[] | null>(null);
  const [loading, setLoading] = useState(false);

  const search = useCallback(async (text: string) => {
    const q = text.trim();
    if (q.length < MIN_CONSULTANT_LENGTH) return;
    setQuery(q);
    setLoading(true);
    setResults(await findTemplates(q));
    setLoading(false);
  }, []);

  /** Вернуться к списку примеров. */
  const reset = useCallback(() => {
    setResults(null);
    setQuery("");
  }, []);

  return { query, setQuery, results, loading, search, reset };
}
