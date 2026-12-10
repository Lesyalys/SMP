// src/screens/call-card/CallCardTacticsSection.tsx
import CardSection from "../../components/ui/CardSection.tsx";
import TacticsEditor from "../../components/tactics/TacticsEditor.tsx";
import TacticsChecklist from "../../components/tactics/TacticsChecklist.tsx";
import type { TacticsDraftActions } from "../../hooks/useTacticsDrafts.ts";
import type { DiagnosisTactic } from "../../types/db.ts";
import type { TacticsDrafts } from "../../types/drafts.ts";

type Props = {
  tactics: DiagnosisTactic[];
  isEditing: boolean;
  drafts: TacticsDrafts;
  actions: TacticsDraftActions;
};

/** Секция «Тактика» карты вызова. */
export default function CallCardTacticsSection({
  tactics,
  isEditing,
  drafts,
  actions,
}: Props) {
  return (
    <CardSection
      icon="❤️"
      subtitle="Текст тактики ведения по диагнозу"
      title="Тактика"
    >
      {isEditing ? (
        <TacticsEditor actions={actions} drafts={drafts} tactics={tactics} />
      ) : (
        <TacticsChecklist tactics={tactics} />
      )}
    </CardSection>
  );
}