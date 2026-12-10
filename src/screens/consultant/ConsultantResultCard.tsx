// src/screens/consultant/ConsultantResultCard.tsx
import { similarityPercent } from "../../DB/consultant.ts";
import type { ConsultantResult } from "../../types/db.ts";

type Props = {
  result: ConsultantResult;
  onOpenCard: (icd10Id: number) => void;
};

function Snippet({ label, text }: { label: string; text: string | null }) {
  if (!text) return null;
  return (
    <p className="mt-1 line-clamp-2 text-[12.5px] text-slate-600">
      <b>{label}:</b> {text}
    </p>
  );
}

/** Карточка найденной карты: код, название, процент похожести, фрагменты. */
export default function ConsultantResultCard({ result, onOpenCard }: Props) {
  return (
    <button
      className="block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-left hover:bg-slate-50"
      onClick={() => result.icd10Id && onOpenCard(result.icd10Id)}
      type="button"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          {result.mkbCode && (
            <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">
              {result.mkbCode}
            </p>
          )}
          <p className="mt-0.5 text-[14px] font-bold text-[#173653]">
            {result.mkbName || "Без названия"}
          </p>
        </div>
        <span className="shrink-0 rounded-md bg-emerald-50 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700">
          {similarityPercent(result.similarity)}
        </span>
      </div>

      <Snippet label="Жалобы" text={result.complaints} />
      <Snippet label="Анамнез" text={result.anamnesis} />
    </button>
  );
}
