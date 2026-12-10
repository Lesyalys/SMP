// src/components/medications/AddMedicationPicker.tsx
import { useMemo } from "react";
import Modal from "../ui/Modal.tsx";
import SearchInput from "../ui/SearchInput.tsx";
import AtxGroupsList from "./AtxGroupsList.tsx";
import AtxSearchResults from "./AtxSearchResults.tsx";
import { useAtxPicker } from "../../hooks/useAtxPicker.ts";
import type { AtxNode } from "../../types/db.ts";

type Props = {
  open: boolean;
  /** Препараты, уже привязанные к карте (нельзя выбрать повторно). */
  alreadyLinkedIds: number[];
  onPick: (med: AtxNode) => void;
  onCreateNew: () => void;
  onClose: () => void;
};

/** Подбор препарата из справочника АТХ: поиск или дерево групп. */
export default function AddMedicationPicker({
  open,
  alreadyLinkedIds,
  onPick,
  onCreateNew,
  onClose,
}: Props) {
  const picker = useAtxPicker(open);
  const linkedIds = useMemo(
    () => new Set(alreadyLinkedIds),
    [alreadyLinkedIds],
  );

  return (
    <Modal
      onClose={onClose}
      open={open}
      size="xl"
      title="Выбрать препарат из справочника"
      footer={
        <div className="mt-4 flex justify-between gap-2 border-t border-slate-100 pt-3">
          <button
            className="rounded-lg border border-dashed border-emerald-400 bg-emerald-50 px-3 py-1.5 text-[12px] font-bold text-emerald-700 hover:bg-emerald-100"
            onClick={onCreateNew}
            type="button"
          >
            + Создать новый препарат
          </button>
          <button
            className="rounded-lg bg-slate-100 px-3 py-1.5 text-[12px] font-bold text-slate-600 hover:bg-slate-200"
            onClick={onClose}
            type="button"
          >
            Отмена
          </button>
        </div>
      }
    >
      <SearchInput
        label="Поиск препарата"
        onChange={picker.setQuery}
        placeholder="Поиск по названию препарата…"
        value={picker.query}
      />

      <div className="mt-3 max-h-[55vh] overflow-y-auto">
        {picker.search.active ? (
          <AtxSearchResults
            linkedIds={linkedIds}
            onPick={onPick}
            results={picker.search.results}
            searching={picker.search.searching}
          />
        ) : (
          <AtxGroupsList
            childrenOf={picker.childrenOf}
            expandedIds={picker.expandedIds}
            groups={picker.groups}
            linkedIds={linkedIds}
            loading={picker.loadingGroups}
            loadingGroupIds={picker.loadingGroupIds}
            onPick={onPick}
            onToggle={picker.toggleGroup}
          />
        )}
      </div>
    </Modal>
  );
}