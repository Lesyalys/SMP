// src/components/tree/MkbTreeList.tsx
import { LoadingText } from "../ui/Text.tsx";
import MkbTreeNode from "./MkbTreeNode.tsx";
import type { MkbNodeActions, MkbTreeController } from "./types.ts";

type Props = {
  tree: MkbTreeController;
  actions?: MkbNodeActions;
};

/** Корневой уровень дерева. */
export default function MkbTreeList({ tree, actions }: Props) {
  if (tree.rootLoading && tree.roots.length === 0) {
    return <LoadingText />;
  }

  return (
    <>
      {tree.roots.map((item) => (
        <MkbTreeNode key={item.ID} item={item} depth={0} tree={tree} actions={actions} />
      ))}
    </>
  );
}