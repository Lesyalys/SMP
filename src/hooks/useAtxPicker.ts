// src/hooks/useAtxPicker.ts
import { useCallback, useEffect, useState } from "react";
import {
  fetchAtxGroupChildren,
  fetchAtxGroups,
  searchAtxLeaves,
} from "../DB/medications.ts";
import { addToSet, removeFromSet } from "../lib/sets.ts";
import { useDebouncedSearch } from "./useDebouncedSearch.ts";
import type { AtxNode } from "../types/db.ts";

/** Состояние подбора препарата из справочника АТХ (группы + поиск). */
export function useAtxPicker(open: boolean) {
  const [query, setQuery] = useState("");
  const [groups, setGroups] = useState<AtxNode[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(false);
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [childrenByGroup, setChildrenByGroup] = useState<
    Record<number, AtxNode[]>
  >({});
  const [loadingGroup, setLoadingGroup] = useState<Set<number>>(new Set());

  const search = useDebouncedSearch(query, searchAtxLeaves);

  // Сброс поиска при закрытии окна (без эффекта).
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (!open) setQuery("");
  }

  useEffect(() => {
    if (!open) return;
    let alive = true;
    void Promise.resolve().then(() => {
      if (alive) setLoadingGroups(true);
    });
    void fetchAtxGroups().then((data) => {
      if (!alive) return;
      setGroups(data);
      setLoadingGroups(false);
    });
    return () => {
      alive = false;
    };
  }, [open]);

  const toggleGroup = useCallback(
    async (group: AtxNode) => {
      const id = group.ID;
      if (expanded.has(id)) {
        setExpanded((prev) => removeFromSet(prev, id));
        return;
      }
      if (!childrenByGroup[id]) {
        setLoadingGroup((prev) => addToSet(prev, id));
        const data = await fetchAtxGroupChildren(id);
        setLoadingGroup((prev) => removeFromSet(prev, id));
        setChildrenByGroup((prev) => ({ ...prev, [id]: data }));
      }
      setExpanded((prev) => addToSet(prev, id));
    },
    [expanded, childrenByGroup],
  );

  return {
    query,
    setQuery,
    groups,
    loadingGroups,
    expandedIds: expanded,
    loadingGroupIds: loadingGroup,
    childrenOf: (groupId: number) => childrenByGroup[groupId],
    toggleGroup,
    search,
  };
}
