// src/features/medications/AtxDirectoryList.tsx
import AtxGroupBlock from "./AtxGroupBlock.tsx";
import AtxItemCard from "./AtxItemCard.tsx";
import { EmptySearchResult, LoadingText } from "../../components/ui/Text.tsx";
import type { AtxDirectoryGroup } from "../../lib/atxDirectory.ts";
import type { AtxAmbulanceFull } from "../../types/db.ts";

type Props = {
  loading: boolean;
  searching: boolean;
  groups: AtxDirectoryGroup[];
  searchResults: AtxAmbulanceFull[];
  expanded: Set<number>;
  onToggleGroup: (id: number) => void;
};

/** Тело справочника препаратов: группы или результаты поиска. */
export default function AtxDirectoryList({
  loading,
  searching,
  groups,
  searchResults,
  expanded,
  onToggleGroup,
}: Props) {
  if (loading) return <LoadingText text="Загрузка препаратов…" />;

  if (searching) {
    if (!searchResults.length) return <EmptySearchResult />;
    return (
      <ul className="space-y-2">
        {searchResults.map((item) => (
          <AtxItemCard item={item} key={item.ID} />
        ))}
      </ul>
    );
  }

  if (!groups.length) return <EmptySearchResult />;

  return (
    <div className="space-y-2">
      {groups.map((block) => (
        <AtxGroupBlock
          block={block}
          expanded={!block.group || expanded.has(block.group.ID)}
          key={block.group?.ID ?? "orphans"}
          onToggle={() => block.group && onToggleGroup(block.group.ID)}
        />
      ))}
    </div>
  );
}
