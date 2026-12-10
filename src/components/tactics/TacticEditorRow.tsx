// src/components/tactics/TacticEditorRow.tsx
import { DeleteToggleButton } from "../ui/Buttons.tsx";

type Props = {
  text: string;
  deleted: boolean;
  onChange: (text: string) => void;
  onToggleDelete: () => void;
};

/** Строка редактирования текста тактики. */
export default function TacticEditorRow({
  text,
  deleted,
  onChange,
  onToggleDelete,
}: Props) {
  return (
    <div
      className={`call-card__tactic ${deleted ? "opacity-50" : ""}`}
      data-deleted={deleted || undefined}
    >
      <span className="call-card__tactic-marker" />
      <textarea
        className={`call-card__textarea flex-1 min-h-[44px] ${
          deleted ? "line-through" : ""
        }`}
        value={text}
        onChange={(e) => onChange(e.target.value)}
        disabled={deleted}
        rows={2}
        placeholder="Текст тактики"
      />
      <DeleteToggleButton deleted={deleted} onClick={onToggleDelete} />
    </div>
  );
}
