// src/hooks/useMkbTree.ts
import { useCallback, useEffect, useState } from "react";
import {
  ROOT_KEY,
  filterRootsWithChildren,
  isKnownLeaf,
  withChildren,
  type TreeNodes,
} from "../lib/tree.ts";
import { addToSet, removeFromSet, toggleInSet } from "../lib/sets.ts";
import type { Icd10Item } from "../types/db.ts";

type Options = {
  /** Дети узла (null — корни). */
  loadChildren: (parentId: number | null) => Promise<Icd10Item[]>;
  /** ID узлов, имеющих детей. */
  loadParentIds: () => Promise<Set<number>>;
  /** Отбрасывать корни без детей (для дерева СМП). */
  filterEmptyRoots?: boolean;
  /** Клик по листу вместо раскрытия (открыть карту). */
  onLeafSelect?: (item: Icd10Item) => void;
  /** Разрешить раскрытие узлов без детей (режим редактора). */
  expandLeaves?: boolean;
};

/** Состояние ленивого дерева МКБ-10: корни, дети, раскрытие, загрузка. */
export function useMkbTree({
  loadChildren,
  loadParentIds,
  filterEmptyRoots = false,
  onLeafSelect,
  expandLeaves = false,
}: Options) {
  const [nodes, setNodes] = useState<TreeNodes>({});
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  // Корни грузятся при монтировании, поэтому «загрузка» — начальное состояние.
  const [loadingNodes, setLoadingNodes] = useState<Set<number | "root">>(
    () => new Set([ROOT_KEY]),
  );
  const [parentIds, setParentIds] = useState<Set<number>>(new Set());
  const [parentIdsLoaded, setParentIdsLoaded] = useState(false);

  const setNodeLoading = useCallback(
    (key: number | "root", loading: boolean) =>
      setLoadingNodes((prev) =>
        loading ? addToSet(prev, key) : removeFromSet(prev, key),
      ),
    [],
  );

  const loadRoots = useCallback(async () => {
    const [roots, parents] = await Promise.all([
      loadChildren(null),
      loadParentIds(),
    ]);
    return {
      roots: filterEmptyRoots ? filterRootsWithChildren(roots, parents) : roots,
      parents,
    };
  }, [loadChildren, loadParentIds, filterEmptyRoots]);

  const applyRoots = useCallback(
    ({ roots, parents }: { roots: Icd10Item[]; parents: Set<number> }) => {
      setNodes((prev) => withChildren(prev, ROOT_KEY, roots));
      setParentIds(parents);
      setParentIdsLoaded(true);
    },
    [],
  );

  useEffect(() => {
    let alive = true;
    void loadRoots()
      .then((result) => {
        if (alive) applyRoots(result);
      })
      .finally(() => {
        if (alive) setNodeLoading(ROOT_KEY, false);
      });
    return () => {
      alive = false;
    };
  }, [loadRoots, applyRoots, setNodeLoading]);

  /** Перезагрузка корней (после создания/скрытия/удаления узлов). */
  async function reloadRoots() {
    setNodeLoading(ROOT_KEY, true);
    applyRoots(await loadRoots());
    setNodeLoading(ROOT_KEY, false);
  }

  /** Перезагрузка детей конкретного узла. */
  async function reloadChildren(parentId: number | null) {
    if (parentId === null) {
      await reloadRoots();
      return;
    }
    const children = await loadChildren(parentId);
    setNodes((prev) => withChildren(prev, parentId, children));
  }

  async function toggleNode(item: Icd10Item) {
    const id = item.ID;

    if (isKnownLeaf(id, parentIdsLoaded, parentIds)) {
      if (!expandLeaves) {
        onLeafSelect?.(item);
        return;
      }
    } else if (expanded.has(id)) {
      setExpanded((prev) => removeFromSet(prev, id));
      return;
    }

    let children = nodes[id];
    if (!children) {
      setNodeLoading(id, true);
      children = await loadChildren(id);
      setNodeLoading(id, false);
      setNodes((prev) => withChildren(prev, id, children));
    }

    if (children.length === 0 && !expandLeaves) {
      onLeafSelect?.(item);
      return;
    }
    setExpanded((prev) => addToSet(prev, id));
  }

  return {
    roots: nodes[ROOT_KEY] ?? [],
    nodes,
    expanded,
    loadingNodes,
    parentIds,
    parentIdsLoaded,
    rootLoading: loadingNodes.has(ROOT_KEY),
    isExpanded: (id: number) => expanded.has(id),
    toggleExpanded: (id: number) =>
      setExpanded((prev) => toggleInSet(prev, id)),
    childrenOf: (id: number) => nodes[id],
    isLeaf: (id: number) => isKnownLeaf(id, parentIdsLoaded, parentIds),
    toggleNode,
    reloadRoots,
    reloadChildren,
  };
}
