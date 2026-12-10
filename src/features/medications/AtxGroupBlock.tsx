// src/features/medications/AtxGroupBlock.tsx
import AtxItemCard from "./AtxItemCard.tsx";
import type { AtxDirectoryGroup } from "../../lib/atxDirectory.ts";

type Props = {
  block: AtxDirectoryGroup;
  expanded: boolean;
  onToggle: () => void;
};

/** Блок группы АТХ со списком препаратов (раскрывается по клику). */
export default function AtxGroupBlock({ block, expanded, onToggle }: Props) {
  const { group, items } = block;

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <button
        className="flex w-full items-center gap-2 px-4 py-3 text-left hover:bg-slate-50"
        onClick={onToggle}
        type="button"
      >
        <span className="flex size-5 shrink-0 items-center justify-center text-[10px] text-slate-400">
          {expanded ? "▼" : "▶"}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13.5px] font-bold text-[#173653]">
            {group?.NAME ?? "Без группы"}
          </span>
          {group?.АТХ?.ATC_CODE && (
            <span className="block text-[11px] text-slate-500">
              {group.АТХ.ATC_CODE}
              {group.АТХ.ATC_NAME ? ` · ${group.АТХ.ATC_NAME}` : ""}
            </span>
          )}
        </span>
        <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-500">
          {items.length}
        </span>
      </button>

      {expanded && (
        <ul className="space-y-2 border-t border-slate-100 bg-slate-50/60 p-3">
          {items.length ? (
            items.map((item) => <AtxItemCard item={item} key={item.ID} />)
          ) : (
            <li className="px-1 text-[12px] text-slate-400">
              В группе нет препаратов
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
