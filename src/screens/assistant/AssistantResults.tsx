// src/screens/assistant/AssistantResults.tsx
/** Найденные ассистентом карты внутри ответа. */
import { similarityPercent } from "../../DB/consultant.ts";
import type { ConsultantResult } from "../../types/db.ts";

type Props = {
  results: ConsultantResult[];
};

export default function AssistantResults({ results }: Props) {
  if (!results.length) return null;

  return (
    <ul className="assistant-results">
      {results.map((result, index) => (
        <li className="assistant-results__item" key={result.templateId ?? index}>
          <div className="assistant-results__head">
            <span className="assistant-results__code">
              {result.mkbCode || "—"}
            </span>
            <span className="assistant-results__match">
              {similarityPercent(result.similarity)}
            </span>
          </div>
          <p className="assistant-results__name">
            {result.mkbName || "Без названия"}
          </p>
        </li>
      ))}
    </ul>
  );
}