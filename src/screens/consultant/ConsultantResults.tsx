// src/screens/consultant/ConsultantResults.tsx
import { LoadingText } from "../../components/ui/Text.tsx";
import ConsultantResultCard from "./ConsultantResultCard.tsx";
import type { ConsultantResult } from "../../types/db.ts";

type Props = {
  loading: boolean;
  results: ConsultantResult[];
  onOpenCard: (icd10Id: number) => void;
};

/** Список карт, подобранных консультантом. */
export default function ConsultantResults({
  loading,
  results,
  onOpenCard,
}: Props) {
  if (loading) return <LoadingText text="Ищу похожие карты…" />;

  if (!results.length) {
    return (
      <p className="text-center text-[13px] text-slate-400">
        Ничего похожего не найдено. Попробуйте описать симптомы иначе.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-[12.5px] text-slate-500">Найдено: {results.length}</p>
      {results.map((result) => (
        <ConsultantResultCard
          key={result.templateId}
          onOpenCard={onOpenCard}
          result={result}
        />
      ))}
    </div>
  );
}
