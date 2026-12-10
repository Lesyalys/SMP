// src/lib/tree.ts
import { ALLOWED_ROOT_LEAVES } from "./constants.ts";
import { parseId } from "./number.ts";
import type { Icd10Item } from "../types/db.ts";

/** Ключ корневого уровня в кэше детей. */
export const ROOT_KEY = "root";

/** Кэш детей узлов: ключ — ID узла или ROOT_KEY. */
export type TreeNodes = Record<string, Icd10Item[]>;

/** Обновление детей узла без мутации состояния. */
export function withChildren(
  nodes: TreeNodes,
  key: string | number,
  children: Icd10Item[],
): TreeNodes {
  return { ...nodes, [key]: children };
}

/**
 * Оставляет только те корни, у которых есть дети в SMP_ICD10,
 * либо это разрешённый одиночный лист из ALLOWED_ROOT_LEAVES.
 * Пустые родительские группы (например, «Новообразования») в дерево не попадают.
 */
export function filterRootsWithChildren(
  roots: Icd10Item[],
  parentIds: ReadonlySet<number>,
): Icd10Item[] {
  return roots.filter(
    (r) => parentIds.has(r.ID) || ALLOWED_ROOT_LEAVES.has(r.MKB_CODE),
  );
}

/** Узел точно без детей (родители уже загружены и id среди них отсутствует). */
export function isKnownLeaf(
  id: number,
  parentIdsLoaded: boolean,
  parentIds: ReadonlySet<number>,
): boolean {
  return parentIdsLoaded && !parentIds.has(id);
}

/** ID родителя узла как число (null — корень). */
export function parentNodeId(item: Pick<Icd10Item, "ID_PARENT">): number | null {
  return parseId(item.ID_PARENT);
}

/** Класс отступа узла дерева (CSS живёт в src/index.css). */
export function nodeDepthClass(depth: number): string {
  const clamped = Math.min(Math.max(depth, 0), 5);
  return `call-card__node--depth-${clamped === 5 ? 5 : clamped}`;
}