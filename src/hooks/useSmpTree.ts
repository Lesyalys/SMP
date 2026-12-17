// src/hooks/useSmpTree.ts
import { useCallback } from "react";
import {
  fetchSmpChildren,
  fetchSmpParentIdsWithChildren,
  searchSmpIcd10,
} from "../DB/smpTree.ts";
import {
  fetchIcd10Children,
  fetchParentIdsWithChildren,
} from "../DB/icd10Tree.ts";
import { useMkbTree } from "./useMkbTree.ts";
import { useDebouncedSearch } from "./useDebouncedSearch.ts";
import type { Icd10Item } from "../types/db.ts";

/**
 * Дерево кодов СМП: только корни/ветви с детьми в SMP_ICD10,
 * листья открывают карту (onLeafSelect).
 */
export function useSmpTree(options: {
  onLeafSelect: (item: Icd10Item) => void;
}) {
  const { onLeafSelect } = options;

  return useMkbTree({
    loadChildren: fetchSmpChildren,
    loadParentIds: fetchSmpParentIdsWithChildren,
    filterEmptyRoots: true,
    onLeafSelect,
  });
}

/** Дерево полного справочника МКБ-10 (все классы, только просмотр). */
export function useIcd10Tree(options?: {
  onLeafSelect?: (item: Icd10Item) => void;
}) {
  const { onLeafSelect } = options ?? {};

  const loadChildren = useCallback(
    (parentId: number | null) => fetchIcd10Children(parentId),
    [],
  );

  return useMkbTree({
    loadChildren,
    loadParentIds: fetchParentIdsWithChildren,
    onLeafSelect,
  });
}

/** Поиск по дереву СМП с дебаунсом. */
export function useSmpSearch(query: string) {
  return useDebouncedSearch(query, searchSmpIcd10);
}
