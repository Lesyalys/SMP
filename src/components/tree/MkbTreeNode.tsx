// src/components/tree/MkbTreeNode.tsx
import { nodeDepthClass } from "../../lib/tree.ts";
import MkbNodeActionsBar from "./MkbNodeActions.tsx";
import type { MkbNodeActions, MkbTreeController } from "./types.ts";
import type { Icd10Item } from "../../types/db.ts";

/** Маркер состояния узла: загрузка / стрелка раскрытия. */
function NodeMark({
  leaf,
  loading,
  expanded,
}: {
  leaf: boolean;
  loading: boolean;
  expanded: boolean;
}) {
  if (leaf) return null;
  if (loading) return <span className="call-card__node-loading">…</span>;
  return (
    <span
      className={
        "call-card__node-arrow" +
        (expanded ? " call-card__node-arrow--expanded" : "")
      }
    >
      ▶
    </span>
  );
}

type Props = {
  item: Icd10Item;
  depth: number;
  tree: MkbTreeController;
  actions?: MkbNodeActions;
};

/** Узел дерева МКБ-10 с рекурсивным раскрытием детей. */
export default function MkbTreeNode({ item, depth, tree, actions }: Props) {
  const expanded = tree.isExpanded(item.ID);
  const children = tree.childrenOf(item.ID);

  return (
    <div key={item.ID} className={`call-card__node ${nodeDepthClass(depth)}`}>
      <div className="flex items-center">
        <button
          className="call-card__node-btn flex-1"
          onClick={() => tree.toggleNode(item)}
          type="button"
        >
          <span className="call-card__node-code">{item.MKB_CODE}</span>
          <span className="call-card__node-name">{item.MKB_NAME}</span>
          <NodeMark
            leaf={tree.isLeaf(item.ID)}
            loading={tree.loadingNodes.has(item.ID)}
            expanded={expanded}
          />
        </button>
        {actions && <MkbNodeActionsBar item={item} actions={actions} />}
      </div>

      {expanded && children && children.length > 0 && (
        <div className="call-card__node-children">
          {children.map((child) => (
            <MkbTreeNode
              key={child.ID}
              item={child}
              depth={depth + 1}
              tree={tree}
              actions={actions}
            />
          ))}
        </div>
      )}
    </div>
  );
}