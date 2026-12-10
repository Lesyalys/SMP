// src/features/medications/AtxItemCard.tsx
import { atxDosageLabel } from "../../lib/atxDirectory.ts";
import type { AtxAmbulanceFull } from "../../types/db.ts";

/** Одна строка ATX_AMBULANCE со всеми полями таблицы. */
export default function AtxItemCard({ item }: { item: AtxAmbulanceFull }) {
  const dosage = atxDosageLabel(item);

  return (
    <li className="rounded-xl border border-slate-100 bg-[#f7f9fa] px-4 py-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="text-[14px] font-bold text-[#173653]">
          {item.NAME ?? "—"}
        </p>
        <div className="flex items-center gap-2">
          {item.АТХ?.ATC_CODE && (
            <span className="rounded-md bg-[#e8eff5] px-2 py-0.5 text-[11px] font-bold text-[#173653]">
              {item.АТХ.ATC_CODE}
            </span>
          )}
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10.5px] font-bold text-slate-500">
            {item.LEVEL === 2 ? "препарат" : "группа"} · ID {item.ID}
          </span>
        </div>
      </div>

      {item.АТХ?.ATC_NAME && (
        <p className="mt-0.5 text-[12px] text-slate-600">
          МНН: {item.АТХ.ATC_NAME}
          {item.АТХ.ATC_NAME_ENG ? ` (${item.АТХ.ATC_NAME_ENG})` : ""}
        </p>
      )}

      {dosage && (
        <p className="mt-0.5 text-[11.5px] text-slate-500">{dosage}</p>
      )}

      {item.RECIPE && (
        <p className="mt-1 whitespace-pre-wrap font-serif text-[12px] italic text-slate-600">
          {item.RECIPE}
        </p>
      )}

      <p className="mt-1 text-[10.5px] text-slate-400">
        ATX_ID: {item.ATX_ID ?? "—"} · PARENT_RECID: {item.PARENT_RECID ?? "—"}
      </p>
    </li>
  );
}
