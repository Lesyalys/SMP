// src/types/drafts.ts
/**
 * Черновики правок карты. Все изменения формы копят здесь и применяются
 * одним сохранением, поэтому значения хранятся в «строковом» виде UI.
 */

/** Черновик общих полей шаблона карты. */
export type TemplateDraft = {
  COMPLAINTS: string;
  ANAMNESIS: string;
  OBJECTIVELY: string;
  LOCAL_STATUS: string;
};

/** Поля шаблона в плоском виде для просмотра. */
export type TemplateFields = {
  complaints: string;
  anamnesis: string;
  objectively: string;
  localStatus: string;
};

/** Черновик текста существующей тактики (ключ — linkId). */
export type TacticDraft = {
  text: string;
};

/** Черновик новой тактики. */
export type NewTacticDraft = {
  tempId: string;
  text: string;
  priority: string;
};

/** Набор черновиков тактик диагноза. */
export type TacticsDrafts = {
  /** Правки существующих тактик, ключ — DIAGNOSIS_MEDICATION_TACTIC.ID. */
  drafts: Record<number, TacticDraft>;
  newTactics: NewTacticDraft[];
  /** linkId тактик, помеченных на удаление. */
  deletedTactics: number[];
};

/** Черновик условия назначения препарата. */
export type ConditionDraft = {
  routes: string;
  condition: string;
  doseA: string;
  doseC: string;
  priority: string;
};

/** Черновик нового условия для существующего препарата. */
export type NewConditionDraft = ConditionDraft & {
  tempId: string;
  existingId: number | null;
};

/** Черновик нового препарата (existingId — выбор из справочника АТХ). */
export type NewMedDraft = {
  tempId: string;
  existingId: number | null;
  name: string;
  unit: string;
  content: string;
  /** Рецепт хранится на препарате (ATX_AMBULANCE.RECIPE). */
  recipe: string;
  condition: ConditionDraft;
};

/** Черновики условий конкретного препарата. */
export type MedDraft = {
  /** Ключ — linkId (ID строки DIAGNOSIS_MEDICATION_TACTIC). */
  conditions: Record<number, ConditionDraft>;
};

/** Состояние черновиков всех препаратов карты. */
export type DraftsState = {
  drafts: Record<number, MedDraft>;
  newMeds: NewMedDraft[];
  newConditions: Record<number, NewConditionDraft[]>;
  deletedMeds: number[];
  deletedConditions: Array<{ medId: number; linkId: number }>;
};

/** Форма узла дерева МКБ-10 в редакторе. */
export type Icd10NodeForm = {
  MKB_CODE: string;
  MKB_NAME: string;
  REC_CODE: string;
};
