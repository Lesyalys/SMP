// src/hooks/useIcd10TreeEditor.ts
import { useCallback } from "react";
import {
  createIcd10Node,
  deleteIcd10Subtree,
  hideIcd10Node,
  isIcd10UsedInSmp,
  showIcd10Node,
  updateIcd10Node,
} from "../DB/icd10Tree.ts";
import { useTreeEditor } from "./useTreeEditor.ts";
import { OK, toResult } from "../lib/result.ts";
import type { MkbNodeActions } from "../components/tree/types.ts";
import type { Icd10Item } from "../types/db.ts";
import type { ToastKind } from "../components/toast.ts";

type Tree = {
  reloadRoots: () => Promise<void>;
  reloadChildren: (parentId: number | null) => Promise<void>;
};

/** CRUD справочного дерева МКБ-10 (таблица ICD10). */
export function useIcd10TreeEditor(
  tree: Tree,
  notify: (message: string, kind?: ToastKind) => void,
  onOpenCallCard?: (item: Icd10Item) => void,
) {
  const reload = useCallback(
    async (parentId: number | null) => {
      if (parentId === null) await tree.reloadRoots();
      else await tree.reloadChildren(parentId);
    },
    [tree],
  );

  const editor = useTreeEditor({
    notify,
    reload,
    create: (payload) => createIcd10Node(payload),
    update: async (item, patch) =>
      toResult(
        await updateIcd10Node(item.ID, patch),
        "Не удалось обновить узел",
      ),
    hide: async (item) =>
      toResult(await hideIcd10Node(item.ID), "Не удалось скрыть узел"),
    show: async (item) =>
      toResult(await showIcd10Node(item.ID), "Не удалось показать узел"),
    remove: async (item) => {
      if (await isIcd10UsedInSmp(item.ID)) {
        return {
          ok: false,
          error: "Код используется в СМП — сначала удалите его из дерева СМП",
        };
      }
      const res = await deleteIcd10Subtree(item.ID);
      return res.ok ? OK : { ok: false, error: res.error };
    },
  });

  const nodeActions: MkbNodeActions = {
    onCreate: editor.nodeForm.openCreate,
    onEdit: editor.nodeForm.openEdit,
    onHide: (item) => void editor.handleToggleHidden(item, false),
    onShow: (item) => void editor.handleToggleHidden(item, true),
    onDelete: (item) => void editor.handleDelete(item),
    onOpenCard: onOpenCallCard,
  };

  return {
    nodeActions,
    openCreateRoot: () => editor.nodeForm.openCreate(null),
    openCreate: editor.nodeForm.openCreate,
    openEdit: editor.nodeForm.openEdit,
    handleDelete: editor.handleDelete,
    nodeModal: {
      open: editor.nodeForm.open,
      title: editor.nodeForm.editing ? "Редактирование узла" : "Новый узел",
      parent: editor.nodeForm.parentForNew,
      form: editor.nodeForm.form,
      onFormChange: editor.nodeForm.setField,
      busy: editor.saving,
      onClose: editor.nodeForm.close,
      onSubmit: () => void editor.handleSave(),
    },
  };
}
