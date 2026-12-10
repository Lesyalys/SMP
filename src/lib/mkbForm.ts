// src/lib/mkbForm.ts
import type {
  CreateIcd10Payload,
  Icd10Item,
  Icd10NodePatch,
} from "../types/db.ts";
import type { Icd10NodeForm } from "../types/drafts.ts";
import { parentNodeId } from "./tree.ts";

/** Пустая форма узла. */
export function emptyNodeForm(): Icd10NodeForm {
  return { MKB_CODE: "", MKB_NAME: "", REC_CODE: "" };
}

/** Заполнение формы из существующего узла. */
export function nodeFormFromItem(item: Icd10Item): Icd10NodeForm {
  return {
    MKB_CODE: item.MKB_CODE ?? "",
    MKB_NAME: item.MKB_NAME ?? "",
    REC_CODE: item.REC_CODE ?? "",
  };
}

/**
 * Проверка формы узла. Возвращает текст ошибки или null, если всё в порядке.
 * Для нового узла код и название обязательны.
 */
export function validateNodeForm(
  form: Icd10NodeForm,
  options: { required: boolean } = { required: true },
): string | null {
  if (!options.required) return null;
  if (!form.MKB_CODE.trim() || !form.MKB_NAME.trim()) {
    return "Код и название обязательны";
  }
  return null;
}

/** Форма → payload создания узла (REC_CODE отдаём на сервер, если пустой). */
export function nodeFormToCreatePayload(
  form: Icd10NodeForm,
  parentId: number | null,
): CreateIcd10Payload {
  return {
    parentId,
    MKB_CODE: form.MKB_CODE,
    MKB_NAME: form.MKB_NAME,
    REC_CODE: form.REC_CODE || undefined,
  };
}

/** Форма → патч обновления узла. */
export function nodeFormToPatch(form: Icd10NodeForm): Icd10NodePatch {
  return {
    MKB_CODE: form.MKB_CODE,
    MKB_NAME: form.MKB_NAME,
    REC_CODE: form.REC_CODE,
  };
}

/** Узел, у которого после правки/создания нужно перезагрузить детей. */
export function affectedParentId(
  edited: Icd10Item | null,
  parentForNew: Icd10Item | null,
): number | null {
  if (edited) return parentNodeId(edited);
  return parentForNew?.ID ?? null;
}
