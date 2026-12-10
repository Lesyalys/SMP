// src/components/medications/AtxGroupsList.tsx
import AtxGroupRow from "./AtxGroupRow.tsx";
import { LoadingText } from "../ui/Text.tsx";
import type { AtxNode } from "../../types/db.ts";

type Props = {
  groups: AtxNode[];
  loading: boolean;
  expandedIds: Set<number>;
  loadingGroupIds: Set<number>;
  childrenOf: (groupId: number) => AtxNode[] | undefined;
  linkedIds: Set<number>;
  onToggle: (group: AtxNode) => void;
  onPick: (leaf: AtxNode) => void;
};

/** Древовидный список групп АТХ с препаратами. */
export default function AtxGroupsList({
  groups,
  loading,
  expandedIds,
  loadingGroupIds,
  childrenOf,
  linkedIds,
  onToggle,
  onPick,
}: Props) {
  if (loading) return <LoadingText text="Загрузка справочника…" />;

  return (
    <>
      {groups.map((group) => (
        <AtxGroupRow
          key={group.ID}
          items={childrenOf(group.ID)}
          expanded={expandedIds.has(group.ID)}
          group={group}
          linkedIds={linkedIds}
          loading={loadingGroupIds.has(group.ID)}
          onPick={onPick}
          onToggle={onToggle}
        />
      ))}
    </>
  );
}
