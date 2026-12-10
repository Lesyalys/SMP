// src/components/medications/AtxGroupRow.tsx
import AtxLeafRow from "./AtxLeafRow.tsx";
import type { AtxNode } from "../../types/db.ts";

type Props = {
  group: AtxNode;
  items?: AtxNode[];
  expanded: boolean;
  loading: boolean;
  linkedIds: Set<number>;
  onToggle: (group: AtxNode) => void;
  onPick: (leaf: AtxNode) => void;
};

/** Группа АТХ с раскрывающимся списком препаратов. */
export default function AtxGroupRow({
  group,
  items,
  expanded,
  loading,
  linkedIds,
  onToggle,
  onPick,
}: Props) {
  return (
    <div>
      <button
        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-slate-50"
        onClick={() => onToggle(group)}
        type="button"
      >
        <span className="flex size-5 shrink-0 items-center justify-center text-[10px] text-slate-400">
          {loading ? "…" : expanded ? "▼" : "▶"}
        </span>
        <span className="flex-1 text-[13.5px] font-bold text-slate-700">
          {group.NAME ?? "—"}
        </span>
      </button>

      {expanded && items && (
        <div className="pl-7">
          {items.length === 0 && (
            <p className="px-2 py-1 text-[12px] text-slate-400">
              Нет препаратов
            </p>
          )}
          {items.map((leaf) => (
            <AtxLeafRow
              key={leaf.ID}
              linked={linkedIds.has(leaf.ID)}
              name={leaf.NAME}
              unit={leaf.UNIT}
              onClick={() => onPick(leaf)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
