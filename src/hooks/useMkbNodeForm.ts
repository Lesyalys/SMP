// src/hooks/useMkbNodeForm.ts
import { useCallback, useState } from "react";
import { emptyNodeForm, nodeFormFromItem } from "../lib/mkbForm.ts";
import type { Icd10Item } from "../types/db.ts";
import type { Icd10NodeForm } from "../types/drafts.ts";

export type NodeFormState = {
  open: boolean;
  form: Icd10NodeForm;
  /** Редактируемый узел (null — создание). */
  editing: Icd10Item | null;
  /** Родитель для создаваемого узла. */
  parentForNew: Icd10Item | null;
};

/** Состояние модальной формы узла дерева МКБ-10. */
export function useMkbNodeForm() {
  const [state, setState] = useState<NodeFormState>({
    open: false,
    form: emptyNodeForm(),
    editing: null,
    parentForNew: null,
  });

  const openCreate = useCallback((parent: Icd10Item | null) => {
    setState({
      open: true,
      form: emptyNodeForm(),
      editing: null,
      parentForNew: parent,
    });
  }, []);

  const openEdit = useCallback((item: Icd10Item) => {
    setState({
      open: true,
      form: nodeFormFromItem(item),
      editing: item,
      parentForNew: null,
    });
  }, []);

  const close = useCallback(
    () => setState((prev) => ({ ...prev, open: false })),
    [],
  );

  const setField = useCallback(
    (patch: Partial<Icd10NodeForm>) =>
      setState((prev) => ({ ...prev, form: { ...prev.form, ...patch } })),
    [],
  );

  return { ...state, openCreate, openEdit, close, setField };
}
