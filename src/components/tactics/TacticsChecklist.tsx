// src/components/tactics/TacticsChecklist.tsx
import { EmptyText } from "../ui/Text.tsx";
import type { DiagnosisTactic } from "../../types/db.ts";

type Props = {
  tactics: DiagnosisTactic[];
};

/** Читаемый список тактик ведения пациента. */
export default function TacticsChecklist({ tactics }: Props) {
  if (tactics.length === 0) {
    return <EmptyText text="Тактики не найдены" />;
  }

  return (
    <>
      {tactics.map((tactic) => (
        <div className="call-card__tactic" key={tactic.linkId}>
          <span className="call-card__tactic-marker" />
          <div className="flex-1">
            <p className="call-card__tactic-text">{tactic.text || "—"}</p>
            {tactic.priority && (
              <div className="flex flex-wrap gap-2 mt-1.5">
                <span className="call-card__tactic-meta">
                  Приоритет: {tactic.priority}
                </span>
              </div>
            )}
          </div>
        </div>
      ))}
    </>
  );
}
