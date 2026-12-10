// src/hooks/useSmpTreeEditor.ts
import { useCallback } from "react";
import {
  createIcd10Node,
  deleteIcd10Subtree,
  updateIcd10Node,
} from "../DB/icd10Tree.ts";
import {
  addToSmp,
  hideSmpNode,
  removeFromSmp,
  showSmpNode,
} from "../DB/smpTree.ts";
import { useTreeEditor } from "./useTreeEditor.ts";
import { OK, toResult } from "../lib/result.ts";
import type { MkbNodeActions } from "../components/tree/types.ts";
import type { Icd10Item } from "../types/db.ts";
import type { ToastKind } from "../components/toast.ts";

type Tree = {
  reloadRoots: () => Promise<void>;
  reloadChildren: (parentId: number | null) => Promise<void>;
};

/** CRUD узлов дерева СМП: правка ICD10 + видимость в SMP_ICD10. */
export function useSmpTreeEditor(
  tree: Tree,
  notify: (message: string, kind?: ToastKind) => void,
) {
  const reload = useCallback(
    async (parentId: number | null) => {
      await tree.reloadRoots();
      if (parentId != null) await tree.reloadChildren(parentId);
    },
    [tree],
  );

  const editor = useTreeEditor({
    notify,
    reload,
    create: async (payload) => {
      const created = await createIcd10Node(payload);
      if (!created.ok) return created;
      if (created.ID) await addToSmp(created.ID);
      return OK;
    },
    update: async (item, patch) =>
      toResult(await updateIcd10Node(item.ID, patch), "Не удалось обновить узел"),
    hide: async (item) =>
      toResult(await hideSmpNode(item.ID), "Не удалось скрыть узел"),
    show: async (item) =>
      toResult(await showSmpNode(item.ID), "Не удалось показать узел"),
    remove: async (item) => {
      const deleted = await deleteIcd10Subtree(item.ID);
      if (deleted.ok) return OK;

      // код используется в других данных — убираем только из СМП
      const unlinked = await removeFromSmp(item.ID);
      if (!unlinked.ok) return deleted;
      notify("Удалено из СМП (код остался в справочнике)", "info");
      return OK;
    },
  });

  const nodeActions: MkbNodeActions = {
    onCreate: editor.nodeForm.openCreate,
    onEdit: editor.nodeForm.openEdit,
    onHide: (item: Icd10Item) => void editor.handleToggleHidden(item, false),
    onShow: (item: Icd10Item) => void editor.handleToggleHidden(item, true),
    onDelete: (item: Icd10Item) => void editor.handleDelete(item),
  };

  const nodeModal = {
    open: editor.nodeForm.open,
    title: editor.nodeForm.editing ? "Редактирование узла СМП" : "Новый узел СМП",
    parent: editor.nodeForm.parentForNew,
    form: editor.nodeForm.form,
    onFormChange: editor.nodeForm.setField,
    busy: editor.saving,
    onClose: editor.nodeForm.close,
    onSubmit: () => void editor.handleSave(),
  };

  return { nodeActions, nodeModal, openCreateRoot: editor.nodeForm.openCreate };
}
