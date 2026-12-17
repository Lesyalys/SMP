// src/components/tree/MkbTreeSection.tsx
import { EmptySearchResult, LoadingText } from "../ui/Text.tsx";
import MkbSearchResults from "./MkbSearchResults.tsx";
import MkbTreeList from "./MkbTreeList.tsx";
import type { MkbTreeController } from "./types.ts";
import type { Icd10Item } from "../../types/db.ts";

type SearchState = {
  active: boolean;
  searching: boolean;
  results: Icd10Item[];
};

type Props = {
  tree: MkbTreeController;
  search: SearchState;
  /** Подсказка под заголовком. */
  hint?: string;
  /** Клик по результату поиска. */
  onSelectResult?: (item: Icd10Item) => void;
};

/** Список кодов МКБ-10: дерево или результаты поиска. */
export default function MkbTreeSection({
  tree,
  search,
  hint,
  onSelectResult,
}: Props) {
  const count = search.active ? search.results.length : tree.roots.length;

  return (
    <section>
      <div className="call-card__list-header">
        <h2 className="call-card__list-title">
          {search.active
            ? search.searching
              ? "Поиск…"
              : "Найдено"
            : "Классы МКБ-10"}
        </h2>
        <span className="call-card__list-count">{count}</span>
      </div>

      {hint && <p className="call-card__list-hint">{hint}</p>}

      <div className="call-card__list">
        {search.active ? (
          search.results.length ? (
            <MkbSearchResults
              results={search.results}
              onSelect={onSelectResult}
            />
          ) : search.searching ? (
            <LoadingText text="Поиск…" />
          ) : (
            <EmptySearchResult />
          )
        ) : (
          <MkbTreeList tree={tree} />
        )}
      </div>
    </section>
  );
}
