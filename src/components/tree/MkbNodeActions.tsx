// src/components/tree/MkbNodeActions.tsx
import { IconButton } from "../ui/Buttons.tsx";
import type { MkbNodeActions } from "./types.ts";
import type { Icd10Item } from "../../types/db.ts";

type Props = {
  item: Icd10Item;
  actions: MkbNodeActions;
};

/** Иконки редактора узла: ＋ / ✎ / 👁 / 👁‍🗨 / 🗑 / ⚙. */
export default function MkbNodeActionsBar({ item, actions }: Props) {
  return (
    <span className="ml-1 flex shrink-0 items-center gap-1">
      <IconButton
        title="Добавить дочерний узел"
        tone="add"
        onClick={() => actions.onCreate(item)}
      >
        ＋
      </IconButton>
      <IconButton
        title="Редактировать узел"
        tone="edit"
        onClick={() => actions.onEdit(item)}
      >
        ✎
      </IconButton>
      {actions.onHide && (
        <IconButton title="Скрыть" tone="hide" onClick={() => actions.onHide!(item)}>
          👁
        </IconButton>
      )}
      {actions.onShow && (
        <IconButton title="Показать" tone="show" onClick={() => actions.onShow!(item)}>
          👁‍🗨
        </IconButton>
      )}
      <IconButton
        title="Удалить узел и потомков"
        tone="delete"
        onClick={() => actions.onDelete(item)}
      >
        🗑
      </IconButton>
      {actions.onOpenCard && (
        <IconButton
          title="Настроить карту"
          onClick={() => actions.onOpenCard!(item)}
        >
          ⚙
        </IconButton>
      )}
    </span>
  );
}