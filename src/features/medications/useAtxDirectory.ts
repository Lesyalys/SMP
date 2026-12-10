// src/features/medications/useAtxDirectory.ts
import { useEffect, useMemo, useState } from "react";
import { fetchAllAtxAmbulance } from "../../DB/medications.ts";
import {
  countAtxMedications,
  filterAtxItems,
  groupAtxItems,
} from "../../lib/atxDirectory.ts";
import { addToSet, removeFromSet } from "../../lib/sets.ts";
import type { AtxAmbulanceFull } from "../../types/db.ts";

/**
 * Состояние каталога препаратов СМП: полная таблица ATX_AMBULANCE,
 * локальный поиск и раскрытие групп.
 */
export function useAtxDirectory() {
  const [items, setItems] = useState<AtxAmbulanceFull[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  useEffect(() => {
    let alive = true;
    void fetchAllAtxAmbulance().then((data) => {
      if (!alive) return;
      setItems(data);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const groups = useMemo(
    () => groupAtxItems(filterAtxItems(items, query)),
    [items, query],
  );

  /** Поиск активен — показываем плоский список вместо групп. */
  const searching = query.trim().length > 0;
  const searchResults = useMemo(
    () => filterAtxItems(items, query),
    [items, query],
  );

  const toggleGroup = (id: number) =>
    setExpanded((prev) =>
      prev.has(id) ? removeFromSet(prev, id) : addToSet(prev, id),
    );

  return {
    loading,
    query,
    setQuery,
    searching,
    groups,
    searchResults,
    expanded,
    toggleGroup,
    totalMedications: countAtxMedications(items),
    totalRows: items.length,
  };
}
