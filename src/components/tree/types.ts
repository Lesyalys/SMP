// src/components/tree/types.ts
import type { useMkbTree } from "../../hooks/useMkbTree.ts";
import type { Icd10Item } from "../../types/db.ts";

/** Состояние и действия дерева, возвращаемые хуком useMkbTree. */
export type MkbTreeController = ReturnType<typeof useMkbTree>;

/** Действия над узлом в режиме редактора дерева. */
export type MkbNodeActions = {
  /** Создать дочерний узел (null — корневой класс). */
  onCreate: (item: Icd10Item | null) => void;
  onEdit: (item: Icd10Item) => void;
  onHide?: (item: Icd10Item) => void;
  onShow?: (item: Icd10Item) => void;
  onDelete: (item: Icd10Item) => void;
  onOpenCard?: (item: Icd10Item) => void;
};
