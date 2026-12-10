// src/lib/medDraft.ts
import type {
  AtxNode,
  CreateMedicationPayload,
  TactikPatch,
} from "../types/db.ts";
import type {
  ConditionDraft,
  DraftsState,
  MedDraft,
  NewConditionDraft,
  NewMedDraft,
} from "../types/drafts.ts";
import type { MedicationConditionView, MedicationView } from "../types/view.ts";
import { makeTempId } from "./id.ts";
import { parseOptionalNumber } from "./number.ts";

/** Пустой черновик условия. */
export function emptyConditionDraft(): ConditionDraft {
  return { routes: "", condition: "", doseA: "", doseC: "", priority: "" };
}

/** Черновик условия из состояния БД. */
export function conditionToDraft(c: MedicationConditionView): ConditionDraft {
  return {
    routes: c.routes ?? "",
    condition: c.condition ?? "",
    doseA: c.doseA != null ? String(c.doseA) : "",
    doseC: c.doseC != null ? String(c.doseC) : "",
    priority: c.priority ?? "",
  };
}

const EMPTY_STATE: DraftsState = {
  drafts: {},
  newMeds: [],
  newConditions: {},
  deletedMeds: [],
  deletedConditions: [],
};

export { EMPTY_STATE as emptyDraftsState };

/** Инициализация черновиков по загруженным препаратам. */
export function initMedDrafts(items: MedicationView[]): DraftsState {
  const drafts: DraftsState["drafts"] = {};
  for (const m of items) {
    const conditions: MedDraft["conditions"] = {};
    for (const c of m.conditions) conditions[c.linkId] = conditionToDraft(c);
    drafts[m.id] = { conditions };
  }
  return { ...EMPTY_STATE, drafts };
}

const emptyMedDraft: MedDraft = { conditions: {} };

/** Черновик условия препарата с откатом на состояние БД. */
export function conditionDraftOf(
  state: DraftsState,
  medId: number,
  condition: MedicationConditionView,
): ConditionDraft {
  return (
    state.drafts[medId]?.conditions[condition.linkId] ??
    conditionToDraft(condition)
  );
}

export function updateCondition(
  state: DraftsState,
  medId: number,
  linkId: number,
  patch: Partial<ConditionDraft>,
): DraftsState {
  const med = state.drafts[medId] ?? emptyMedDraft;
  const base = med.conditions[linkId] ?? emptyConditionDraft();
  return {
    ...state,
    drafts: {
      ...state.drafts,
      [medId]: {
        conditions: { ...med.conditions, [linkId]: { ...base, ...patch } },
      },
    },
  };
}

export function addNewCondition(
  state: DraftsState,
  medId: number,
): DraftsState {
  const draft: NewConditionDraft = {
    ...emptyConditionDraft(),
    tempId: makeTempId("c"),
    existingId: null,
  };
  return {
    ...state,
    newConditions: {
      ...state.newConditions,
      [medId]: [...(state.newConditions[medId] ?? []), draft],
    },
  };
}

export function updateNewCondition(
  state: DraftsState,
  medId: number,
  tempId: string,
  patch: Partial<ConditionDraft>,
): DraftsState {
  return {
    ...state,
    newConditions: {
      ...state.newConditions,
      [medId]: (state.newConditions[medId] ?? []).map((c) =>
        c.tempId === tempId ? { ...c, ...patch } : c,
      ),
    },
  };
}

export function removeNewCondition(
  state: DraftsState,
  medId: number,
  tempId: string,
): DraftsState {
  return {
    ...state,
    newConditions: {
      ...state.newConditions,
      [medId]: (state.newConditions[medId] ?? []).filter(
        (c) => c.tempId !== tempId,
      ),
    },
  };
}

export function toggleConditionDeletion(
  state: DraftsState,
  medId: number,
  linkId: number,
): DraftsState {
  const isDeleted = isConditionDeleted(state, medId, linkId);
  return {
    ...state,
    deletedConditions: isDeleted
      ? state.deletedConditions.filter(
          (x) => !(x.medId === medId && x.linkId === linkId),
        )
      : [...state.deletedConditions, { medId, linkId }],
  };
}

export function isConditionDeleted(
  state: DraftsState,
  medId: number,
  linkId: number,
): boolean {
  return state.deletedConditions.some(
    (x) => x.medId === medId && x.linkId === linkId,
  );
}

export function toggleMedicationDeletion(
  state: DraftsState,
  medId: number,
): DraftsState {
  return {
    ...state,
    deletedMeds: state.deletedMeds.includes(medId)
      ? state.deletedMeds.filter((x) => x !== medId)
      : [...state.deletedMeds, medId],
  };
}

export function isMedicationDeleted(
  state: DraftsState,
  medId: number,
): boolean {
  return state.deletedMeds.includes(medId);
}

function newMedDraft(
  patch: Pick<
    NewMedDraft,
    "existingId" | "name" | "unit" | "content" | "recipe"
  >,
): NewMedDraft {
  return {
    tempId: makeTempId("m"),
    condition: emptyConditionDraft(),
    ...patch,
  };
}

/** Препарат из справочника АТХ → черновик «новое условие для препарата». */
export function addExistingMedication(
  state: DraftsState,
  med: AtxNode,
): DraftsState {
  if (med.LEVEL !== 2) return state;
  if (state.newMeds.some((n) => n.existingId === med.ID)) return state;
  return {
    ...state,
    newMeds: [
      ...state.newMeds,
      newMedDraft({
        existingId: med.ID,
        name: med.NAME ?? "",
        unit: med.UNIT ?? "",
        content: med.CONTENT ?? "",
        recipe: "",
      }),
    ],
  };
}

/** Пустой черновик препарата «с нуля». */
export function addBlankMedication(state: DraftsState): DraftsState {
  return {
    ...state,
    newMeds: [
      ...state.newMeds,
      newMedDraft({
        existingId: null,
        name: "",
        unit: "",
        content: "",
        recipe: "",
      }),
    ],
  };
}

export function updateNewMedication(
  state: DraftsState,
  tempId: string,
  patch: Partial<Omit<NewMedDraft, "condition" | "tempId">>,
): DraftsState {
  return {
    ...state,
    newMeds: state.newMeds.map((n) =>
      n.tempId === tempId ? { ...n, ...patch } : n,
    ),
  };
}

export function updateNewMedicationCondition(
  state: DraftsState,
  tempId: string,
  patch: Partial<ConditionDraft>,
): DraftsState {
  return {
    ...state,
    newMeds: state.newMeds.map((n) =>
      n.tempId === tempId
        ? { ...n, condition: { ...n.condition, ...patch } }
        : n,
    ),
  };
}

export function removeNewMedication(
  state: DraftsState,
  tempId: string,
): DraftsState {
  return {
    ...state,
    newMeds: state.newMeds.filter((n) => n.tempId !== tempId),
  };
}

/** id препаратов, уже привязанных к карте или выбранных в черновик. */
export function linkedMedicationIds(
  items: MedicationView[],
  state: DraftsState,
): number[] {
  return [
    ...items.map((m) => m.id),
    ...state.newMeds
      .map((n) => n.existingId)
      .filter((x): x is number => x != null),
  ];
}

/** Черновик условия → значения TACTIK (пустая строка → null). */
export function conditionDraftToValues(draft: ConditionDraft): TactikPatch {
  return {
    ROUTES: draft.routes || null,
    CONDITION: draft.condition || null,
    DOSE_A: parseOptionalNumber(draft.doseA),
    DOSE_C: parseOptionalNumber(draft.doseC),
    PRIORITY: draft.priority || null,
  };
}

/** Сравнение текстовых значений с учётом «пусто = null». */
function sameText(
  draftValue: string | null | undefined,
  dbValue: string | null | undefined,
): boolean {
  return (draftValue ?? "") === (dbValue ?? "");
}

/** Патч TACTIK только из реально изменённых полей условия. */
export function buildTactikPatch(
  draft: ConditionDraft,
  current: MedicationConditionView,
): TactikPatch {
  const next = conditionDraftToValues(draft);
  const patch: TactikPatch = {};
  if (!sameText(next.ROUTES, current.routes)) patch.ROUTES = next.ROUTES;
  if (!sameText(next.CONDITION, current.condition))
    patch.CONDITION = next.CONDITION;
  if (next.DOSE_A !== current.doseA) patch.DOSE_A = next.DOSE_A;
  if (next.DOSE_C !== current.doseC) patch.DOSE_C = next.DOSE_C;
  if (!sameText(next.PRIORITY, current.priority))
    patch.PRIORITY = next.PRIORITY;
  return patch;
}

/** Черновик нового препарата → payload создания ATX_AMBULANCE + TACTIK. */
export function newMedicationPayload(
  med: NewMedDraft,
): CreateMedicationPayload {
  return {
    NAME: med.name.trim(),
    UNIT: med.unit.trim() || null,
    CONTENT: med.content.trim() || null,
    RECIPE: med.recipe.trim() || null,
    ...conditionDraftToValues(med.condition),
  };
}

/** Черновик нового препарата пригоден к сохранению. */
export function isNewMedicationValid(med: NewMedDraft): boolean {
  return med.existingId != null || med.name.trim() !== "";
}
