// src/components/tactics/NewTacticRow.tsx
import { IconButton } from "../ui/Buttons.tsx";

type Props = {
  text: string;
  onChange: (text: string) => void;
  onRemove: () => void;
};

/** Строка новой (ещё не сохранённой) тактики. */
export default function NewTacticRow({ text, onChange, onRemove }: Props) {
  return (
    <div className="call-card__tactic" data-new="true">
      <span className="call-card__tactic-marker call-card__tactic-marker--new" />
      <textarea
        className="call-card__textarea flex-1 min-h-11"
        value={text}
        onChange={(e) => onChange(e.target.value)}
        rows={2}
        placeholder="Новая тактика"
        autoFocus
      />
      <IconButton tone="delete" onClick={onRemove} title="Убрать">
        ✕
      </IconButton>
    </div>
  );
}
