// src/components/tactics/TacticsEditor.tsx
import NewTacticRow from "./NewTacticRow.tsx";
import TacticEditorRow from "./TacticEditorRow.tsx";
import { AddButton } from "../ui/Buttons.tsx";
import { EmptyText } from "../ui/Text.tsx";
import {
  isTacticDeleted,
  tacticTextOf,
  visibleTactics,
} from "../../lib/tacticsDraft.ts";
import type { TacticsDraftActions } from "../../hooks/useTacticsDrafts.ts";
import type { DiagnosisTactic } from "../../types/db.ts";
import type { TacticsDrafts } from "../../types/drafts.ts";

type Props = {
  tactics: DiagnosisTactic[];
  drafts: TacticsDrafts;
  actions: TacticsDraftActions;
};

/** Редактор тактик ведения пациента (черновики правок). */
export default function TacticsEditor({ tactics, drafts, actions }: Props) {
  const visible = visibleTactics(tactics, drafts);

  return (
    <div className="space-y-3">
      {visible.length === 0 && drafts.newTactics.length === 0 && (
        <EmptyText text="Тактики не добавлены" />
      )}

      {visible.map((tactic) => (
        <TacticEditorRow
          deleted={isTacticDeleted(drafts, tactic.linkId)}
          key={tactic.linkId}
          onChange={(text) => actions.setText(tactic.linkId, text)}
          onToggleDelete={() => actions.toggleDelete(tactic.linkId)}
          text={tacticTextOf(tactic, drafts)}
        />
      ))}

      {drafts.newTactics.map((item) => (
        <NewTacticRow
          key={item.tempId}
          onChange={(text) => actions.updateNew(item.tempId, text)}
          onRemove={() => actions.removeNew(item.tempId)}
          text={item.text}
        />
      ))}

      <AddButton onClick={actions.add}>+ Добавить тактику</AddButton>
    </div>
  );
}
