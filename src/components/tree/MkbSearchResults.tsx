// src/components/tree/MkbSearchResults.tsx
import MkbNodeActionsBar from "./MkbNodeActions.tsx";
import type { MkbNodeActions } from "./types.ts";
import type { Icd10Item } from "../../types/db.ts";

type Props = {
  results: Icd10Item[];
  /** Клик по строке (открыть карту) — если не задан, строка не кликабельна. */
  onSelect?: (item: Icd10Item) => void;
  actions?: MkbNodeActions;
};

/** Плоский список результатов поиска по МКБ-10. */
export default function MkbSearchResults({ results, onSelect, actions }: Props) {
  return (
    <>
      {results.map((item) => (
        <div
          key={item.ID}
          className="call-card__search-item flex items-center justify-between"
        >
          {onSelect ? (
            <button
              className="flex-1 text-left"
              onClick={() => onSelect(item)}
              type="button"
            >
              <span className="call-card__code">{item.MKB_CODE}</span>
              <span className="call-card__search-name">{item.MKB_NAME}</span>
            </button>
          ) : (
            <span className="flex-1">
              <span className="call-card__code">{item.MKB_CODE}</span>
              <span className="call-card__search-name">{item.MKB_NAME}</span>
            </span>
          )}
          {actions && <MkbNodeActionsBar item={item} actions={actions} />}
        </div>
      ))}
    </>
  );
}