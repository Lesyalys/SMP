// src/hooks/useDiagnosisCard.ts
import { useCallback, useEffect, useRef, useState } from "react";
import { fetchDiagnosisCard } from "../DB/diagnosisCard.ts";
import { fetchSmpByIcd10Id, fetchTemplateById } from "../DB/templates.ts";
import { flattenConditions } from "../lib/normalize.ts";
import type {
  DiagnosisTactic,
  DiseaseTemplateFull,
  Icd10Item,
  SmpIcd10,
} from "../types/db.ts";
import type { MedicationView } from "../types/view.ts";

export type DiagnosisCardState = {
  selected: Icd10Item | null;
  smp: SmpIcd10 | null;
  template: DiseaseTemplateFull | null;
  medications: MedicationView[];
  tactics: DiagnosisTactic[];
  loading: boolean;
};

const EMPTY_STATE: DiagnosisCardState = {
  selected: null,
  smp: null,
  template: null,
  medications: [],
  tactics: [],
  loading: false,
};

/** Загрузка и хранение выбранной карты диагноза. */
export function useDiagnosisCard() {
  const [state, setState] = useState<DiagnosisCardState>(EMPTY_STATE);
  const selectedRef = useRef<Icd10Item | null>(null);

  useEffect(() => {
    selectedRef.current = state.selected;
  }, [state.selected]);

  /** Полный цикл чтения карты: SMP-запись, шаблон, препараты, тактики. */
  async function fetchAll(item: Icd10Item): Promise<DiagnosisCardState> {
    const [smp, card] = await Promise.all([
      fetchSmpByIcd10Id(item.ID),
      fetchDiagnosisCard(item.ID),
    ]);
    const template = smp?.DISEASE_TEMPLATES_ID
      ? await fetchTemplateById(Number(smp.DISEASE_TEMPLATES_ID))
      : null;

    return {
      selected: item,
      smp,
      template,
      medications: flattenConditions(card.medications),
      tactics: card.tactics,
      loading: false,
    };
  }

  /** Выбор кода и загрузка его карты. */
  const load = useCallback(async (item: Icd10Item) => {
    setState({ ...EMPTY_STATE, selected: item, loading: true });
    setState(await fetchAll(item));
  }, []);

  /** Перечитать карту с сервера (после сохранения). */
  const reload = useCallback(async () => {
    const item = selectedRef.current;
    if (!item) return;
    setState(await fetchAll(item));
  }, []);

  /** Установка карточки СМП/шаблона, созданной ensureSmpCard. */
  const attachSmpCard = useCallback(
    (smp: SmpIcd10, template: DiseaseTemplateFull) =>
      setState((prev) => ({ ...prev, smp, template })),
    [],
  );

  const clear = useCallback(() => setState(EMPTY_STATE), []);

  return { ...state, load, reload, clear, attachSmpCard };
}
