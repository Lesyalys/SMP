// src/screens/assistant/AssistantResults.tsx
/** Найденные ассистентом карты: клик открывает готовую карту целиком. */
import { similarityPercent } from "../../DB/consultant.ts";
import type { ConsultantResult } from "../../types/db.ts";

type Props = {
  results: ConsultantResult[];
  onOpenCard?: (result: ConsultantResult) => void;
};

/** Поля шаблона, из которых берём фрагменты для предпросмотра. */
const SNIPPET_FIELDS = [
  { label: "Жалобы", key: "complaints" },
  { label: "Анамнез", key: "anamnesis" },
  { label: "Объективно", key: "objectively" },
  { label: "Локальный статус", key: "localStatus" },
] as const;

export default function AssistantResults({ results, onOpenCard }: Props) {
  if (!results.length) return null;

  return (
    <ul className="assistant-results">
      {results.map((result, index) => {
        const openable = result.icd10Id != null && Boolean(onOpenCard);
        const snippets = SNIPPET_FIELDS.filter(
          (field) => result[field.key],
        ).slice(0, 2);

        return (
          <li
            className="assistant-results__item"
            key={result.templateId ?? index}
          >
            <button
              className="assistant-results__btn"
              disabled={!openable}
              onClick={() => onOpenCard?.(result)}
              type="button"
            >
              <span className="assistant-results__head">
                <span className="assistant-results__code">
                  {result.mkbCode || "—"}
                </span>
                <span className="assistant-results__match">
                  {similarityPercent(result.similarity)}
                </span>
              </span>
              <span className="assistant-results__name">
                {result.mkbName || "Без названия"}
              </span>

              {snippets.map((field) => (
                <span className="assistant-results__snippet" key={field.key}>
                  <b>{field.label}:</b> {result[field.key]}
                </span>
              ))}

              {openable && (
                <span className="assistant-results__hint">Открыть карту →</span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
