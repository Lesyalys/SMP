// src/components/tree/types.ts
import type { useMkbTree } from "../../hooks/useMkbTree.ts";

/** Состояние и действия дерева, возвращаемые хуком useMkbTree. */
export type MkbTreeController = ReturnType<typeof useMkbTree>;
