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
  /** В режиме редактора листья раскрываем, а не открываем карту. */
  expandLeaves?: boolean;
}) {
  const { onLeafSelect, expandLeaves = false } = options;

  return useMkbTree({
    loadChildren: fetchSmpChildren,
    loadParentIds: fetchSmpParentIdsWithChildren,
    filterEmptyRoots: true,
    onLeafSelect,
    expandLeaves,
  });
}

/**
 * Дерево полного справочника МКБ-10 (все классы).
 * Для редактора листья раскрываются, чтобы можно было добавить потомка.
 */
export function useIcd10Tree(options: {
  onLeafSelect?: (item: Icd10Item) => void;
  expandLeaves?: boolean;
}) {
  const { onLeafSelect, expandLeaves = false } = options;

  const loadChildren = useCallback(
    (parentId: number | null) => fetchIcd10Children(parentId),
    [],
  );

  const tree = useMkbTree({
    loadChildren,
    loadParentIds: fetchParentIdsWithChildren,
    onLeafSelect,
    expandLeaves,
  });

  return tree;
}

/** Поиск по дереву СМП с дебаунсом. */
export function useSmpSearch(query: string) {
  return useDebouncedSearch(query, searchSmpIcd10);
}
