// src/components/medications/AtxSearchResults.tsx
import AtxLeafRow from "./AtxLeafRow.tsx";
import { EmptySearchResult, LoadingText } from "../ui/Text.tsx";
import type { AtxNode } from "../../types/db.ts";

type Props = {
  results: AtxNode[];
  searching: boolean;
  linkedIds: Set<number>;
  onPick: (leaf: AtxNode) => void;
};

/** Результаты поиска препаратов по названию. */
export default function AtxSearchResults({
  results,
  searching,
  linkedIds,
  onPick,
}: Props) {
  if (searching) return <LoadingText text="Поиск…" />;
  if (results.length === 0) return <EmptySearchResult />;

  return (
    <div className="px-2">
      {results.map((leaf) => (
        <AtxLeafRow
          key={leaf.ID}
          linked={linkedIds.has(leaf.ID)}
          name={leaf.NAME}
          unit={leaf.UNIT}
          onClick={() => onPick(leaf)}
        />
      ))}
    </div>
  );
}