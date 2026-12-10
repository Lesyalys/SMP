// src/hooks/useTreeEditor.ts
import { useCallback, useState } from "react";
import { useMkbNodeForm } from "./useMkbNodeForm.ts";
import { parentNodeId } from "../lib/tree.ts";
import {
  affectedParentId,
  nodeFormToCreatePayload,
  nodeFormToPatch,
  validateNodeForm,
} from "../lib/mkbForm.ts";
import type {
  ActionResult,
  CreateIcd10Payload,
  Icd10Item,
  Icd10NodePatch,
} from "../types/db.ts";
import type { ToastKind } from "../components/toast.ts";

type Handlers = {
  /** Создание узла (parent — узел-родитель для сообщений/побочных шагов). */
  create: (
    payload: CreateIcd10Payload,
    parent: Icd10Item | null,
  ) => Promise<ActionResult>;
  update: (item: Icd10Item, patch: Icd10NodePatch) => Promise<ActionResult>;
  /** Мягкое скрытие узла (опционально — не во всех деревьях есть). */
  hide?: (item: Icd10Item) => Promise<ActionResult>;
  show?: (item: Icd10Item) => Promise<ActionResult>;
  remove: (item: Icd10Item) => Promise<ActionResult>;
  /** Перезагрузка корней и детей узла-родителя. */
  reload: (parentId: number | null) => Promise<void>;
  notify: (message: string, kind?: ToastKind) => void;
};

/** Логика редактора дерева МКБ-10: форма узла + CRUD с перезагрузкой ветки. */
export function useTreeEditor(handlers: Handlers) {
  const nodeForm = useMkbNodeForm();
  const [saving, setSaving] = useState(false);

  const reload = useCallback(
    async (edited: Icd10Item | null, parentForNew: Icd10Item | null) => {
      await handlers.reload(affectedParentId(edited, parentForNew));
    },
    [handlers],
  );

  const handleSave = useCallback(async () => {
    const invalid = validateNodeForm(nodeForm.form);
    if (invalid) {
      handlers.notify(invalid, "error");
      return;
    }

    setSaving(true);
    const result = nodeForm.editing
      ? await handlers.update(nodeForm.editing, nodeFormToPatch(nodeForm.form))
      : await handlers.create(
          nodeFormToCreatePayload(
            nodeForm.form,
            nodeForm.parentForNew?.ID ?? null,
          ),
          nodeForm.parentForNew,
        );
    setSaving(false);

    if (!result.ok) {
      handlers.notify(result.error ?? "Не удалось сохранить узел", "error");
      return;
    }

    handlers.notify(
      nodeForm.editing ? "Узел обновлён" : "Узел создан",
      "success",
    );
    nodeForm.close();
    await reload(nodeForm.editing, nodeForm.parentForNew);
  }, [handlers, nodeForm, reload]);

  /** Скрытие/показ узла (если дерево это поддерживает). */
  const handleToggleHidden = useCallback(
    async (item: Icd10Item, hidden: boolean) => {
      const action = hidden ? handlers.show : handlers.hide;
      if (!action) return;

      const result = await action(item);
      if (!result.ok) {
        handlers.notify(
          result.error ?? "Не удалось изменить видимость",
          "error",
        );
        return;
      }
      handlers.notify(
        hidden ? "Показано в дереве" : "Скрыто из дерева",
        "success",
      );
      await handlers.reload(parentNodeId(item));
    },
    [handlers],
  );

  const handleDelete = useCallback(
    async (item: Icd10Item) => {
      const confirmed = window.confirm(
        `Удалить «${item.MKB_CODE} ${item.MKB_NAME}» вместе с дочерними узлами?`,
      );
      if (!confirmed) return;

      const result = await handlers.remove(item);
      if (!result.ok) {
        handlers.notify(result.error ?? "Не удалось удалить узел", "error");
        return;
      }
      handlers.notify("Узел удалён", "success");
      await reload(null, item);
    },
    [handlers, reload],
  );

  return {
    nodeForm,
    saving,
    handleSave,
    handleToggleHidden,
    handleDelete,
  };
}
