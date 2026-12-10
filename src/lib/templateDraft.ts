// src/lib/templateDraft.ts
import type { DiseaseTemplateFull, TemplatePatch } from "../types/db.ts";
import type { TemplateDraft, TemplateFields } from "../types/drafts.ts";

/** Патч черновика по одному полю. */
export function draftPatch(
  key: keyof TemplateDraft,
  value: string,
): Partial<TemplateDraft> {
  return { [key]: value };
}

/** Пустой черновик общих полей. */
export const emptyTemplateDraft: TemplateDraft = {
  COMPLAINTS: "",
  ANAMNESIS: "",
  OBJECTIVELY: "",
  LOCAL_STATUS: "",
};

/** Описание общего поля карты: ключи черновика/просмотра и подпись. */
export type TemplateFieldDescriptor = {
  draftKey: keyof TemplateDraft;
  viewKey: keyof TemplateFields;
  label: string;
};

/** Порядок и подписи общих полей карты. */
export const TEMPLATE_FIELDS: TemplateFieldDescriptor[] = [
  { draftKey: "COMPLAINTS", viewKey: "complaints", label: "Жалобы" },
  { draftKey: "ANAMNESIS", viewKey: "anamnesis", label: "Анамнез заболевания" },
  { draftKey: "OBJECTIVELY", viewKey: "objectively", label: "Объективно" },
  {
    draftKey: "LOCAL_STATUS",
    viewKey: "localStatus",
    label: "Локальный статус",
  },
];

/** Шаблон БД → черновик формы. */
export function templateToDraft(
  template: DiseaseTemplateFull | null,
): TemplateDraft {
  return {
    COMPLAINTS: template?.COMPLAINTS ?? "",
    ANAMNESIS: template?.ANAMNESIS ?? "",
    OBJECTIVELY: template?.OBJECTIVELY ?? "",
    LOCAL_STATUS: template?.LOCAL_STATUS ?? "",
  };
}

/** Шаблон БД → плоское представление для режима просмотра. */
export function templateFields(
  template: DiseaseTemplateFull | null,
): TemplateFields {
  const draft = templateToDraft(template);
  const result = {} as TemplateFields;
  for (const field of TEMPLATE_FIELDS)
    result[field.viewKey] = draft[field.draftKey];
  return result;
}

/**
 * Патч обновления шаблона: только реально изменённые поля.
 * Пустой объект означает «сохранять нечего».
 */
export function buildTemplatePatch(
  draft: TemplateDraft,
  template: DiseaseTemplateFull | null,
): TemplatePatch {
  const patch: TemplatePatch = {};
  for (const { draftKey } of TEMPLATE_FIELDS) {
    if (draft[draftKey] !== (template?.[draftKey] ?? "")) {
      patch[draftKey] = draft[draftKey];
    }
  }
  return patch;
}

export function isPatchEmpty(patch: object): boolean {
  return Object.keys(patch).length === 0;
}
