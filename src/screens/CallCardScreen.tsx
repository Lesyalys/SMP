// src/screens/CallCardScreen.tsx
import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../DB/supabase.ts";
import { useToast } from "../components/toast.ts";
import EditorLogin from "./EditorLogin.tsx";
import MedicationEditorModal from "../components/MedicationEditorModal.tsx";
import {
  emptyDraftsState as emptyDraftMeds,
  type DraftsState,
} from "../components/EditableMedicationsList.tsx";
import {
  fetchTemplateById,
  fetchSmpByIcd10Id,
  ensureSmpCard,
  fetchSmpChildren,
  searchSmpIcd10,
  fetchSmpParentIdsWithChildren,
  fetchDiagnosisCard,
  updateDiseaseTemplate,
  createMedicationForIcd10,
  linkExistingMedicationWithTactic,
  updateTactik,
  unlinkTactic,
  unlinkMedicationFromIcd10,
  createDiagnosisTactic,
  updateDiagnosisTacticText,
  unlinkDiagnosisTactic,
  addToSmp,
  hideSmpNode,
  showSmpNode,
  removeFromSmp,
  createIcd10Node,
  updateIcd10Node,
  deleteIcd10Subtree,
} from "../DB/queries.ts";
import type {
  DiseaseTemplateFull,
  AtxNode,
  SmpIcd10,
  DiagnosisTactic,
  MedicationWithCondition,
} from "../DB/queries.ts";
import { flattenConditions } from "../utils/normalize.ts";

import CallCardHeader from "./call-card/CallCardHeader.tsx";
import CallCardMkbTree from "./call-card/CallCardMkbTree.tsx";
import CallCardDiagnosis from "./call-card/CallCardDiagnosis.tsx";
import CallCardTemplateSection from "./call-card/CallCardTemplateSection.tsx";
import CallCardMedicationsSection from "./call-card/CallCardMedicationsSection.tsx";
import CallCardTacticsSection from "./call-card/CallCardTacticsSection.tsx";
import CallCardRecipesSection from "./call-card/CallCardRecipesSection.tsx";
import {
  emptyTacticsDrafts,
  type Icd10Item,
  type TemplateDraft,
  type TacticDraft,
  type TacticsDrafts,
} from "./call-card/types.ts";

type Props = {
  onBack: () => void;
  initialSelected?: Icd10Item | null;
};

const emptyTemplateDraft: TemplateDraft = {
  COMPLAINTS: "",
  ANAMNESIS: "",
  OBJECTIVELY: "",
  LOCAL_STATUS: "",
};

/**
 * Разрешённые одиночные листья, которые могут не иметь детей в SMP_ICD10,
 * но должны отображаться как корни (например, Z51.9 — «Другая медицинская помощь»).
 * При необходимости расширьте список.
 */
const ALLOWED_ROOT_LEAVES = new Set<string>(["Z51.9"]);

function templateToDraft(tpl: DiseaseTemplateFull | null): TemplateDraft {
  return {
    COMPLAINTS: tpl?.COMPLAINTS ?? "",
    ANAMNESIS: tpl?.ANAMNESIS ?? "",
    OBJECTIVELY: tpl?.OBJECTIVELY ?? "",
    LOCAL_STATUS: tpl?.LOCAL_STATUS ?? "",
  };
}

function tacticsToDrafts(tactics: DiagnosisTactic[]): TacticsDrafts {
  const drafts: Record<number, TacticDraft> = {};
  for (const t of tactics) drafts[t.linkId] = { text: t.text };
  return { drafts, newTactics: [], deletedTactics: [] };
}

/**
 * Оставляет только те корни, у которых есть дети в SMP_ICD10
 * (либо это разрешённый одиночный лист из ALLOWED_ROOT_LEAVES).
 * Это ключевой фикс: пустые родительские группы (например, «Новообразования»)
 * больше не попадают в дерево.
 */
function filterRootsWithChildren(
  roots: Icd10Item[],
  parentIds: Set<number>,
): Icd10Item[] {
  return roots.filter(
    (r) => parentIds.has(r.ID) || ALLOWED_ROOT_LEAVES.has(r.MKB_CODE),
  );
}

export default function CallCardScreen({ onBack, initialSelected }: Props) {
  const [query, setQuery] = useState("");

  const [nodes, setNodes] = useState<Record<string, Icd10Item[]>>({});
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [loadingNodes, setLoadingNodes] = useState<Set<number | "root">>(
    new Set(),
  );
  const [parentIds, setParentIds] = useState<Set<number>>(new Set());
  const [parentIdsLoaded, setParentIdsLoaded] = useState(false);
  const [searchResults, setSearchResults] = useState<Icd10Item[]>([]);
  const [searching, setSearching] = useState(false);

  // Режим редактора дерева СМП
  const [treeEditing, setTreeEditing] = useState(false);
  const [treeFormOpen, setTreeFormOpen] = useState(false);
  const [treeEditingNode, setTreeEditingNode] = useState<Icd10Item | null>(
    null,
  );
  const [treeParentForNew, setTreeParentForNew] = useState<Icd10Item | null>(
    null,
  );
  const [treeForm, setTreeForm] = useState({
    MKB_CODE: "",
    MKB_NAME: "",
    REC_CODE: "",
  });
  const [treeSaving, setTreeSaving] = useState(false);

  const [selected, setSelected] = useState<Icd10Item | null>(null);
  const [smp, setSmp] = useState<SmpIcd10 | null>(null);
  const [template, setTemplate] = useState<DiseaseTemplateFull | null>(null);
  const [medicationsRaw, setMedicationsRaw] = useState<
    MedicationWithCondition[]
  >([]);
  const [diagnosisTactics, setDiagnosisTactics] = useState<DiagnosisTactic[]>(
    [],
  );
  const [loadingTemplate, setLoadingTemplate] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [createBlank, setCreateBlank] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickedMed, setPickedMed] = useState<AtxNode | null>(null);
  const [saving, setSaving] = useState(false);
  const [draftTemplate, setDraftTemplate] =
    useState<TemplateDraft>(emptyTemplateDraft);
  const [draftMeds, setDraftMeds] = useState<DraftsState>(emptyDraftMeds);
  const [draftTactics, setDraftTactics] =
    useState<TacticsDrafts>(emptyTacticsDrafts);

  const [editorLoginOpen, setEditorLoginOpen] = useState(false);

  const [editMed, setEditMed] = useState<{
    id: number;
    name: string | null;
    unit: string | null;
    content: string | null;
    recipe: string | null;
  } | null>(null);

  const reqIdRef = useRef(0);
  const searchMode = query.trim().length >= 2;
  const { notify } = useToast();

  // --- Загрузка корней СМП (только те, у кого есть дети в SMP_ICD10) ---
  useEffect(() => {
    let alive = true;
    (async () => {
      setLoadingNodes((s) => new Set(s).add("root"));
      const [allRoots, parents] = await Promise.all([
        fetchSmpChildren(null),
        fetchSmpParentIdsWithChildren(),
      ]);
      if (!alive) return;
      const roots = filterRootsWithChildren(allRoots, parents);
      setNodes((n) => ({ ...n, root: roots }));
      setParentIds(parents);
      setParentIdsLoaded(true);
      setLoadingNodes((s) => {
        const next = new Set(s);
        next.delete("root");
        return next;
      });
    })();
    return () => {
      alive = false;
    };
  }, []);

  // --- Поиск (searchSmpIcd10 читает SMP_ICD10) ---
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setSearchResults([]);
      setSearching(false);
      return;
    }
    const t = setTimeout(async () => {
      const myId = ++reqIdRef.current;
      setSearching(true);
      const data = await searchSmpIcd10(q);
      if (myId !== reqIdRef.current) return;
      setSearchResults(data);
      setSearching(false);
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  // Открыть карту для переданного кода (из редактора МКБ)
  useEffect(() => {
    if (initialSelected) void loadTemplateFor(initialSelected);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSelected]);

  const medications = useMemo(
    () => flattenConditions(medicationsRaw),
    [medicationsRaw],
  );

  // --- Перезагрузка корней/ветки ---
  async function reloadRoots() {
    const [allRoots, parents] = await Promise.all([
      fetchSmpChildren(null),
      fetchSmpParentIdsWithChildren(),
    ]);
    const roots = filterRootsWithChildren(allRoots, parents);
    setNodes((n) => ({ ...n, root: roots }));
    setParentIds(parents);
    setParentIdsLoaded(true);
  }

  async function reloadChildren(parentId: number | null) {
    const children = await fetchSmpChildren(parentId);

    if (parentId === null) {
      // при перезагрузке корней отсекаем пустые родительские группы
      const parents =
        parentIdsLoaded && parentIds.size > 0
          ? parentIds
          : await fetchSmpParentIdsWithChildren();
      if (parents !== parentIds) {
        setParentIds(parents);
        setParentIdsLoaded(true);
      }
      const roots = filterRootsWithChildren(children, parents);
      setNodes((n) => ({ ...n, root: roots }));
      return;
    }

    setNodes((n) => ({ ...n, [parentId]: children }));
  }

  // --- Режим редактора дерева ---
  function openTreeCreate(parent: Icd10Item | null) {
    setTreeEditingNode(null);
    setTreeParentForNew(parent);
    setTreeForm({ MKB_CODE: "", MKB_NAME: "", REC_CODE: "" });
    setTreeFormOpen(true);
  }
  function openTreeEdit(item: Icd10Item) {
    setTreeEditingNode(item);
    setTreeParentForNew(null);
    setTreeForm({
      MKB_CODE: item.MKB_CODE,
      MKB_NAME: item.MKB_NAME,
      REC_CODE: item.REC_CODE ?? "",
    });
    setTreeFormOpen(true);
  }

  async function handleTreeSave() {
    setTreeSaving(true);
    try {
      if (treeEditingNode) {
        const ok = await updateIcd10Node(treeEditingNode.ID, {
          MKB_CODE: treeForm.MKB_CODE,
          MKB_NAME: treeForm.MKB_NAME,
          REC_CODE: treeForm.REC_CODE,
        });
        if (!ok) throw new Error("Не удалось обновить узел");
        notify("Узел обновлён", "success");
      } else {
        if (!treeForm.MKB_CODE.trim() || !treeForm.MKB_NAME.trim()) {
          throw new Error("Код и название обязательны");
        }
        const res = await createIcd10Node({
          parentId: treeParentForNew?.ID ?? null,
          MKB_CODE: treeForm.MKB_CODE,
          MKB_NAME: treeForm.MKB_NAME,
          REC_CODE: treeForm.REC_CODE || undefined,
        });
        if (!res.ok) throw new Error(res.error ?? "Не удалось создать узел");
        // добавляем новый код в СМП, чтобы он был виден в списке
        if (res.ID) await addToSmp(res.ID);
        notify("Узел создан и добавлен в СМП", "success");
      }
      setTreeFormOpen(false);
      const parentId =
        treeEditingNode?.ID_PARENT != null
          ? Number(treeEditingNode.ID_PARENT)
          : (treeParentForNew?.ID ?? null);

      // после любых правок обновляем и корни (могли появиться/исчезнуть дети),
      // и конкретную ветку
      await reloadRoots();
      if (parentId != null) await reloadChildren(parentId);
    } catch (e) {
      notify(e instanceof Error ? e.message : String(e), "error");
    } finally {
      setTreeSaving(false);
    }
  }

  async function handleTreeHide(item: Icd10Item) {
    const ok = await hideSmpNode(item.ID);
    if (ok) {
      notify("Скрыто из СМП", "success");
      await reloadRoots();
      await reloadChildren(
        item.ID_PARENT != null ? Number(item.ID_PARENT) : null,
      );
    } else notify("Не удалось скрыть", "error");
  }
  async function handleTreeShow(item: Icd10Item) {
    const ok = await showSmpNode(item.ID);
    if (ok) {
      notify("Показано в СМП", "success");
      await reloadRoots();
      await reloadChildren(
        item.ID_PARENT != null ? Number(item.ID_PARENT) : null,
      );
    } else notify("Не удалось показать", "error");
  }
  async function handleTreeDelete(item: Icd10Item) {
    if (
      !confirm(
        `Удалить «${item.MKB_CODE} ${item.MKB_NAME}» из СМП и всех потомков?`,
      )
    )
      return;
    const res = await deleteIcd10Subtree(item.ID);
    if (!res.ok) {
      // если нельзя удалить из ICD10 (используется), хотя бы убираем из СМП
      const r2 = await removeFromSmp(item.ID);
      if (!r2.ok) {
        notify(`Ошибка удаления: ${res.error}`, "error");
        return;
      }
      notify("Удалено из СМП (код остался в справочнике)", "info");
    } else {
      notify(`Удалено узлов: ${res.deleted}`, "success");
    }
    await reloadRoots();
    await reloadChildren(
      item.ID_PARENT != null ? Number(item.ID_PARENT) : null,
    );
  }

  // --- Клик «Режим редактирования» карты ---
  async function handleStartEditing() {
    if (!selected) return;

    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      setEditorLoginOpen(true);
      return;
    }

    if (!smp || !template) {
      const ensured = await ensureSmpCard(selected.ID);
      if (!ensured) {
        notify("Не удалось добавить диагноз в базу СМП", "error");
        return;
      }
      setSmp(ensured.smp);
      setTemplate(ensured.template);
      setDraftTemplate(templateToDraft(ensured.template));
    }

    setIsEditing(true);
  }

  async function toggleNode(item: Icd10Item) {
    const id = item.ID;

    // если детей в SMP_ICD10 нет — сразу открываем карту
    if (parentIdsLoaded && !parentIds.has(id)) {
      handlePick(item);
      return;
    }

    if (expanded.has(id)) {
      setExpanded((prev) => {
        const n = new Set(prev);
        n.delete(id);
        return n;
      });
      return;
    }

    if (!nodes[id]) {
      setLoadingNodes((s) => new Set(s).add(id));
      const children = await fetchSmpChildren(id);
      setLoadingNodes((s) => {
        const n = new Set(s);
        n.delete(id);
        return n;
      });
      setNodes((n) => ({ ...n, [id]: children }));
      if (children.length === 0) {
        if (!treeEditing) {
          handlePick(item);
          return;
        }
      }
    } else if (nodes[id].length === 0) {
      if (!treeEditing) {
        handlePick(item);
        return;
      }
    }
    setExpanded((prev) => new Set(prev).add(id));
  }

  async function loadTemplateFor(item: Icd10Item) {
    setSelected(item);
    setSmp(null);
    setTemplate(null);
    setMedicationsRaw([]);
    setDiagnosisTactics([]);
    setDraftTactics(emptyTacticsDrafts);
    setLoadingTemplate(true);
    setIsEditing(false);
    setDraftMeds(emptyDraftMeds);
    setDraftTemplate(emptyTemplateDraft);
    setPickedMed(null);
    setCreateBlank(false);
    setPickerOpen(false);
    setEditMed(null);

    const [smpRec, card] = await Promise.all([
      fetchSmpByIcd10Id(item.ID),
      fetchDiagnosisCard(item.ID),
    ]);
    setSmp(smpRec);

    let tpl: DiseaseTemplateFull | null = null;
    if (smpRec?.DISEASE_TEMPLATES_ID) {
      tpl = await fetchTemplateById(Number(smpRec.DISEASE_TEMPLATES_ID));
    }
    setTemplate(tpl);
    setMedicationsRaw(card.medications);
    setDiagnosisTactics(card.tactics);
    setDraftTactics(tacticsToDrafts(card.tactics));
    setDraftTemplate(templateToDraft(tpl));
    setLoadingTemplate(false);
  }

  async function handlePick(item: Icd10Item) {
    await loadTemplateFor(item);
  }

  function resetEditing() {
    setDraftTemplate(templateToDraft(template));
    setDraftMeds(emptyDraftMeds);
    setDraftTactics(tacticsToDrafts(diagnosisTactics));
    setPickedMed(null);
    setCreateBlank(false);
    setPickerOpen(false);
    setIsEditing(false);
  }

  async function reloadMedications() {
    if (!selected) return;
    const card = await fetchDiagnosisCard(selected.ID);
    setMedicationsRaw(card.medications);
    setDiagnosisTactics(card.tactics);
    setDraftTactics(tacticsToDrafts(card.tactics));
  }

  function handleQueryChange(v: string) {
    setQuery(v);
    setSelected(null);
    setSmp(null);
    setTemplate(null);
    setMedicationsRaw([]);
    setDiagnosisTactics([]);
    setDraftTactics(emptyTacticsDrafts);
    setIsEditing(false);
  }
  function handleClearQuery() {
    handleQueryChange("");
  }
  function handleChangeDiagnosis() {
    setSelected(null);
    setSmp(null);
    setTemplate(null);
    setMedicationsRaw([]);
    setDiagnosisTactics([]);
    setDraftTactics(emptyTacticsDrafts);
    setIsEditing(false);
    setQuery("");
  }

  function handlePickExisting(med: AtxNode) {
    if (med.LEVEL !== 2) {
      console.warn("[picker] не препарат:", med);
      return;
    }
    setPickedMed(med);
    setPickerOpen(false);
  }
  function handleCreateNew() {
    setCreateBlank(true);
    setPickerOpen(false);
  }
  function consumeExternal() {
    setPickedMed(null);
    setCreateBlank(false);
  }

  async function handleSave() {
    if (!selected) return;
    setSaving(true);
    try {
      let tpl = template;
      if (!smp || !tpl) {
        const ensured = await ensureSmpCard(selected.ID);
        if (!ensured) throw new Error("Не удалось добавить диагноз в базу СМП");
        setSmp(ensured.smp);
        tpl = ensured.template;
        setTemplate(tpl);
      }

      if (tpl) {
        const patch: Partial<
          Pick<
            DiseaseTemplateFull,
            "COMPLAINTS" | "ANAMNESIS" | "OBJECTIVELY" | "LOCAL_STATUS"
          >
        > = {};
        if (draftTemplate.COMPLAINTS !== (tpl.COMPLAINTS ?? ""))
          patch.COMPLAINTS = draftTemplate.COMPLAINTS;
        if (draftTemplate.ANAMNESIS !== (tpl.ANAMNESIS ?? ""))
          patch.ANAMNESIS = draftTemplate.ANAMNESIS;
        if (draftTemplate.OBJECTIVELY !== (tpl.OBJECTIVELY ?? ""))
          patch.OBJECTIVELY = draftTemplate.OBJECTIVELY;
        if (draftTemplate.LOCAL_STATUS !== (tpl.LOCAL_STATUS ?? ""))
          patch.LOCAL_STATUS = draftTemplate.LOCAL_STATUS;
        if (Object.keys(patch).length > 0) {
          const ok = await updateDiseaseTemplate(tpl.ID, patch);
          if (!ok) throw new Error("Не удалось сохранить шаблон");
        }
      }

      // ТАКТИКИ ДИАГНОЗА
      for (const linkId of draftTactics.deletedTactics) {
        const res = await unlinkDiagnosisTactic(linkId);
        if (!res.ok)
          throw new Error(`Не удалось удалить тактику ${linkId}: ${res.error}`);
      }
      for (const t of diagnosisTactics) {
        if (draftTactics.deletedTactics.includes(t.linkId)) continue;
        const d = draftTactics.drafts[t.linkId];
        if (!d) continue;
        if (d.text !== t.text) {
          const ok = await updateDiagnosisTacticText(t.linkId, d.text);
          if (!ok) throw new Error(`Не удалось сохранить тактику ${t.linkId}`);
        }
      }
      for (const n of draftTactics.newTactics) {
        if (!n.text.trim()) continue;
        const res = await createDiagnosisTactic(
          selected.ID,
          n.text.trim(),
          n.priority || null,
        );
        if (!res.ok)
          throw new Error(`Не удалось создать тактику: ${res.error}`);
      }

      // УСЛОВИЯ ПРЕПАРАТОВ
      for (const del of draftMeds.deletedConditions) {
        const med = medications.find((x) => x.id === del.medId);
        if (!med) continue;
        const cond = med.conditions.find((x) => x.linkId === del.linkId);
        const res = await unlinkTactic(del.linkId, cond?.id ?? null);
        if (!res.ok)
          throw new Error(
            `Не удалось удалить условие ${del.linkId}: ${res.error}`,
          );
      }
      for (const medId of draftMeds.deletedMeds) {
        const med = medications.find((x) => x.id === medId);
        if (!med) continue;
        const sourceId = med.icd10Id ?? selected.ID;
        const res = await unlinkMedicationFromIcd10(sourceId, medId);
        if (!res.ok)
          throw new Error(`Не удалось удалить препарат ${medId}: ${res.error}`);
      }
      for (const m of medications) {
        if (draftMeds.deletedMeds.includes(m.id)) continue;
        const medDraft = draftMeds.drafts[m.id];
        if (!medDraft) continue;
        for (const c of m.conditions) {
          if (
            draftMeds.deletedConditions.some(
              (x) => x.medId === m.id && x.linkId === c.linkId,
            )
          )
            continue;
          const d = medDraft.conditions[c.linkId];
          if (!d) continue;
          const doseA = d.doseA.trim() === "" ? null : Number(d.doseA);
          const doseC = d.doseC.trim() === "" ? null : Number(d.doseC);
          const patch: Record<string, any> = {};
          if (d.routes !== (c.routes ?? "")) patch.ROUTES = d.routes || null;
          if (d.condition !== (c.condition ?? ""))
            patch.CONDITION = d.condition || null;
          if (doseA !== c.doseA) patch.DOSE_A = doseA;
          if (doseC !== c.doseC) patch.DOSE_C = doseC;
          if (d.priority !== (c.priority ?? ""))
            patch.PRIORITY = d.priority || null;
          if (Object.keys(patch).length > 0) {
            const ok = await updateTactik(c.id, patch as any);
            if (!ok) throw new Error(`Не удалось сохранить условие ${c.id}`);
          }
        }
      }
      for (const [medIdStr, list] of Object.entries(draftMeds.newConditions)) {
        const medId = Number(medIdStr);
        if (draftMeds.deletedMeds.includes(medId)) continue;
        for (const nc of list) {
          const doseA = nc.doseA.trim() === "" ? null : Number(nc.doseA);
          const doseC = nc.doseC.trim() === "" ? null : Number(nc.doseC);
          const res = await linkExistingMedicationWithTactic(
            selected.ID,
            medId,
            {
              ROUTES: nc.routes || null,
              CONDITION: nc.condition || null,
              DOSE_A: doseA,
              DOSE_C: doseC,
              PRIORITY: nc.priority || null,
            },
          );
          if (!res.ok)
            throw new Error(
              `Не удалось добавить условие к препарату ${medId}: ${res.error}`,
            );
        }
      }
      for (const n of draftMeds.newMeds) {
        const c = n.condition;
        const doseA = c.doseA.trim() === "" ? null : Number(c.doseA);
        const doseC = c.doseC.trim() === "" ? null : Number(c.doseC);
        if (n.existingId) {
          const res = await linkExistingMedicationWithTactic(
            selected.ID,
            n.existingId,
            {
              ROUTES: c.routes || null,
              CONDITION: c.condition || null,
              DOSE_A: doseA,
              DOSE_C: doseC,
              PRIORITY: c.priority || null,
            },
          );
          if (!res.ok)
            throw new Error(
              `Не удалось добавить условие к препарату ${n.existingId}: ${res.error}`,
            );
        } else {
          if (!n.name.trim()) continue;
          const created = await createMedicationForIcd10(selected.ID, {
            NAME: n.name.trim(),
            UNIT: n.unit.trim() || null,
            CONTENT: n.content.trim() || null,
            RECIPE: n.recipe.trim() || null,
            ROUTES: c.routes || null,
            CONDITION: c.condition || null,
            DOSE_A: doseA,
            DOSE_C: doseC,
            PRIORITY: c.priority || null,
          });
          if (!created)
            throw new Error(`Не удалось создать препарат "${n.name}"`);
        }
      }

      const [smpRec, card] = await Promise.all([
        fetchSmpByIcd10Id(selected.ID),
        fetchDiagnosisCard(selected.ID),
      ]);
      setSmp(smpRec);
      const reloadedTpl = smpRec?.DISEASE_TEMPLATES_ID
        ? await fetchTemplateById(Number(smpRec.DISEASE_TEMPLATES_ID))
        : null;
      setTemplate(reloadedTpl);
      setMedicationsRaw(card.medications);
      setDiagnosisTactics(card.tactics);
      setDraftTactics(tacticsToDrafts(card.tactics));
      setDraftTemplate(templateToDraft(reloadedTpl));
      setDraftMeds(emptyDraftMeds);
      setPickedMed(null);
      setCreateBlank(false);
      setIsEditing(false);
    } catch (err) {
      console.error("save error:", err);
      notify("Ошибка сохранения. Подробности в консоли.", "error");
    } finally {
      setSaving(false);
    }
  }

  const cardFields = useMemo(
    () => ({
      complaints: template?.COMPLAINTS ?? "",
      anamnesis: template?.ANAMNESIS ?? "",
      objectively: template?.OBJECTIVELY ?? "",
      localStatus: template?.LOCAL_STATUS ?? "",
    }),
    [template],
  );

  const templateNotice = useMemo(() => {
    if (!smp)
      return "Диагноз ещё не в базе СМП. «Режим редактирования» добавит его.";
    if (!smp.is_active) return "Диагноз отключён в базе СМП.";
    if (!template) return "Шаблон для данного диагноза не заполнен в базе.";
    return null;
  }, [smp, template]);

  return (
    <main className="call-card">
      {editorLoginOpen && (
        <EditorLogin
          onSuccess={() => {
            setEditorLoginOpen(false);
            void handleStartEditing();
          }}
          onCancel={() => setEditorLoginOpen(false)}
        />
      )}

      {editMed && (
        <MedicationEditorModal
          medId={editMed.id}
          initial={{
            NAME: editMed.name,
            UNIT: editMed.unit,
            CONTENT: editMed.content,
            RECIPE: editMed.recipe,
          }}
          open
          onClose={() => setEditMed(null)}
          onSaved={() => {
            void reloadMedications();
            notify("Препарат сохранён", "success");
          }}
        />
      )}

      <CallCardHeader
        query={query}
        onQueryChange={handleQueryChange}
        onClear={handleClearQuery}
        onBack={onBack}
        treeEditing={treeEditing}
        onToggleTreeEditing={() => setTreeEditing((v) => !v)}
      />

      <div className="call-card__body">
        {!selected && (
          <div>
            {treeEditing && (
              <div className="px-5 pb-2 flex gap-2">
                <button
                  type="button"
                  className="call-card__btn-edit"
                  onClick={() => openTreeCreate(null)}
                >
                  + Корневой класс
                </button>
              </div>
            )}
            <CallCardMkbTree
              searchMode={searchMode}
              searching={searching}
              searchResults={searchResults}
              rootNodes={nodes.root ?? []}
              rootLoading={loadingNodes.has("root") && !nodes.root}
              parentIdsLoaded={parentIdsLoaded}
              parentIds={parentIds}
              expanded={expanded}
              nodes={nodes}
              loadingNodes={loadingNodes}
              onToggle={toggleNode}
              onPickFromSearch={handlePick}
              onOpenGroup={handlePick}
              treeEditing={treeEditing}
              onTreeCreate={openTreeCreate}
              onTreeEdit={openTreeEdit}
              onTreeHide={handleTreeHide}
              onTreeShow={handleTreeShow}
              onTreeDelete={handleTreeDelete}
            />
          </div>
        )}

        {selected && (
          <article className="call-card__card">
            <CallCardDiagnosis
              code={selected.MKB_CODE}
              name={selected.MKB_NAME}
              onChangeDiagnosis={handleChangeDiagnosis}
            />

            <CallCardTemplateSection
              isEditing={isEditing}
              loading={loadingTemplate}
              notice={templateNotice}
              fields={cardFields}
              draft={draftTemplate}
              onDraftChange={(patch) =>
                setDraftTemplate((s) => ({ ...s, ...patch }))
              }
            />

            <CallCardMedicationsSection
              medications={medications}
              isEditing={isEditing}
              saving={saving}
              pickerOpen={pickerOpen}
              pickedMed={pickedMed}
              createBlank={createBlank}
              onEditMedication={setEditMed}
              draftMeds={draftMeds}
              onDraftMedsChange={setDraftMeds}
              onRequestPicker={() => setPickerOpen(true)}
              onPickExisting={handlePickExisting}
              onCreateNew={handleCreateNew}
              onClosePicker={() => setPickerOpen(false)}
              onConsumeExternal={consumeExternal}
              onEditStart={handleStartEditing}
              onSave={handleSave}
              onCancel={resetEditing}
            />

            <CallCardTacticsSection
              tactics={diagnosisTactics}
              isEditing={isEditing}
              drafts={draftTactics}
              onDraftsChange={setDraftTactics}
            />

            <CallCardRecipesSection
              medications={medications}
              mkbCode={selected.MKB_CODE}
              mkbName={selected.MKB_NAME}
            />
          </article>
        )}
      </div>

      {treeFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
            <h3 className="text-[16px] font-extrabold">
              {treeEditingNode ? "Редактирование узла СМП" : "Новый узел СМП"}
            </h3>
            {treeParentForNew && (
              <p className="mt-1 text-[12px] text-slate-500">
                Родитель: {treeParentForNew.MKB_CODE}{" "}
                {treeParentForNew.MKB_NAME}
              </p>
            )}
            <div className="mt-4 space-y-3">
              <label className="block text-[12px] text-slate-500">
                Код МКБ *
                <input
                  type="text"
                  value={treeForm.MKB_CODE}
                  onChange={(e) =>
                    setTreeForm((s) => ({ ...s, MKB_CODE: e.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[14px]"
                />
              </label>
              <label className="block text-[12px] text-slate-500">
                Название *
                <input
                  type="text"
                  value={treeForm.MKB_NAME}
                  onChange={(e) =>
                    setTreeForm((s) => ({ ...s, MKB_NAME: e.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[14px]"
                />
              </label>
              <label className="block text-[12px] text-slate-500">
                REC_CODE (опционально)
                <input
                  type="text"
                  value={treeForm.REC_CODE}
                  onChange={(e) =>
                    setTreeForm((s) => ({ ...s, REC_CODE: e.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[14px]"
                />
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTreeFormOpen(false)}
                disabled={treeSaving}
                className="rounded-lg bg-slate-100 px-4 py-2 text-[13px] font-bold text-slate-600"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={handleTreeSave}
                disabled={treeSaving}
                className="rounded-lg bg-[#173653] px-4 py-2 text-[13px] font-bold text-white"
              >
                {treeSaving ? "Сохранение…" : "Сохранить"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
