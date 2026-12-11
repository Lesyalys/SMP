// src/types/db.ts
/**
 * Типы предметной области, отражающие таблицы Supabase.
 * Имена полей совпадают с колонками БД (MKB_CODE, DOSE_A, ...),
 * чтобы не терять соответствие на границе слоя данных.
 */

/** Узел справочника МКБ-10 (таблица ICD10) в плоском виде для дерева. */
export type Icd10Item = {
  ID: number;
  MKB_CODE: string;
  MKB_NAME: string;
  /** В БД хранится как строка; null — корень дерева. */
  ID_PARENT: string | null;
  REC_CODE: string;
};

/** Шаблон текста карты (DISEASE_TEMPLATES). */
export type DiseaseTemplateFull = {
  ID: number;
  COMPLAINTS: string | null;
  ANAMNESIS: string | null;
  OBJECTIVELY: string | null;
  LOCAL_STATUS: string | null;
};

/** Справочник МНН (таблица «АТХ»). */
export type AtxItem = {
  RECID: number;
  ATC_CODE: string | null;
  ATC_NAME: string | null;
  ATC_NAME_ENG: string | null;
};

/** Узел ATX_AMBULANCE: LEVEL 1 — группа, LEVEL 2 — препарат. */
export type AtxNode = {
  ID: number;
  NAME: string | null;
  UNIT: string | null;
  CONTENT: string | null;
  PARENT_RECID: number | null;
  LEVEL: number | null;
  АТХ: AtxItem | null;
};

/** Полная строка ATX_AMBULANCE для справочника препаратов СМП. */
export type AtxAmbulanceFull = {
  ID: number;
  NAME: string | null;
  UNIT: string | null;
  CONTENT: string | null;
  RECIPE: string | null;
  ATX_ID: number | null;
  PARENT_RECID: number | null;
  LEVEL: number | null;
  АТХ: AtxItem | null;
  RECOMMENDATIONS: string | null;
};

/** Краткое представление препарата ATX_AMBULANCE для редактора. */
export type AtxAmbulanceShort = {
  ID: number;
  NAME: string | null;
  UNIT: string | null;
  CONTENT: string | null;
  RECIPE: string | null;
  АТХ: AtxItem | null;
};

/** Карточка диагноза в базе СМП (SMP_ICD10). */
export type SmpIcd10 = {
  id: number;
  icd10_id: number;
  is_active: boolean;
  note: string | null;
  DISEASE_TEMPLATES_ID: number | null;
};

/** Условия/параметры назначения препарата (TACTIK). */
export type TactikItem = {
  ID: number;
  ROUTES: string | null;
  CONDITION: string | null;
  DOSE_A: number | null;
  DOSE_C: number | null;
  PRIORITY: string | null;
};

/** Условие препарата в контексте связи с диагнозом. */
export type MedicationCondition = TactikItem & {
  /** DIAGNOSIS_MEDICATION_TACTIC.ID — id связи «диагноз ↔ препарат ↔ тактика». */
  LINK_ID: number;
  TACTIK_TEXT: string | null;
};

/** Препарат со списком условий назначения. */
export type MedicationWithCondition = {
  med: AtxAmbulanceShort & { _icd10Id?: number };
  conditions: MedicationCondition[];
};

/** Тактика ведения по диагнозу (TACTIK_TEXT связи с диагнозом). */
export type DiagnosisTactic = {
  /** DIAGNOSIS_MEDICATION_TACTIC.ID */
  linkId: number;
  /** TACTIK.ID, если привязан */
  tactikId: number | null;
  text: string;
  priority: string | null;
};

/** Полная карта диагноза: препараты с условиями + тактики. */
export type DiagnosisCard = {
  medications: MedicationWithCondition[];
  tactics: DiagnosisTactic[];
};

/** Результат операции слоя данных без возвращаемых данных. */
export type ActionResult = { ok: boolean; error?: string };

/** Результат удаления поддерева МКБ-10. */
export type DeleteSubtreeResult = {
  ok: boolean;
  deleted: number;
  error?: string;
};

/** Патч редактирования узла МКБ-10. */
export type Icd10NodePatch = {
  MKB_CODE?: string;
  MKB_NAME?: string;
  REC_CODE?: string;
};

/** Данные для создания узла МКБ-10. */
export type CreateIcd10Payload = Icd10NodePatch & {
  parentId: number | null;
};

/** Патч препарата ATX_AMBULANCE. */
export type AtxAmbulancePatch = Partial<
  Pick<AtxAmbulanceShort, "NAME" | "UNIT" | "CONTENT" | "RECIPE">
>;

/** Патч условий назначения TACTIK. */
export type TactikPatch = Partial<
  Pick<TactikItem, "ROUTES" | "CONDITION" | "DOSE_A" | "DOSE_C" | "PRIORITY">
>;

/** Значения условия + текст тактики в связи (TACTIK_TEXT). */
export type TactikValues = TactikPatch & { TACTIK_TEXT?: string | null };

/** Патч шаблона карты. */
export type TemplatePatch = Partial<
  Pick<
    DiseaseTemplateFull,
    "COMPLAINTS" | "ANAMNESIS" | "OBJECTIVELY" | "LOCAL_STATUS"
  >
>;

/** Значения нового препарата со связанным условием. */
export type CreateMedicationPayload = AtxAmbulancePatch & TactikValues;

/** Препарат, выбранный для правки в модальном окне. */
export type MedicationEditTarget = Pick<
  AtxAmbulanceShort,
  "NAME" | "UNIT" | "CONTENT" | "RECIPE"
> & {
  id: number;
};

/** Результат семантического поиска консультанта. */
export type ConsultantResult = {
  templateId: number;
  similarity: number;
  complaints: string | null;
  anamnesis: string | null;
  objectively: string | null;
  localStatus: string | null;
  mkbCode: string | null;
  mkbName: string | null;
  icd10Id: number | null;
};
