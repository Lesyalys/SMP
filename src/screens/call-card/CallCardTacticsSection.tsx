// src/screens/call-card/CallCardTacticsSection.tsx
import type { DiagnosisTactic } from "../../DB/queries.ts";
import type { TacticsDrafts } from "./types.ts";

type Props = {
  tactics: DiagnosisTactic[];
  isEditing: boolean;
  drafts: TacticsDrafts;
  onDraftsChange: (next: TacticsDrafts) => void;
};

export default function CallCardTacticsSection({
  tactics,
  isEditing,
  drafts,
  onDraftsChange,
}: Props) {
  // Обновить текст существующей тактики
  function updateDraft(linkId: number, text: string) {
    onDraftsChange({
      ...drafts,
      drafts: { ...drafts.drafts, [linkId]: { text } },
    });
  }

  // Удалить тактику (существующую — пометить deleted, новую — убрать из newTactics)
  function removeTactic(linkId: number) {
    const isNew = drafts.newTactics.some((n) => n.tempId === linkId);
    if (isNew) {
      onDraftsChange({
        ...drafts,
        newTactics: drafts.newTactics.filter((n) => n.tempId !== linkId),
      });
      return;
    }
    onDraftsChange({
      ...drafts,
      deletedTactics: [...drafts.deletedTactics, linkId],
    });
  }

  // Добавить новую тактику (пустую, с временным отрицательным id)
  function addTactic() {
    const tempId = -Date.now();
    onDraftsChange({
      ...drafts,
      newTactics: [...drafts.newTactics, { tempId, text: "", priority: null }],
    });
  }

  // Обновить текст новой тактики
  function updateNewTactic(tempId: number, text: string) {
    onDraftsChange({
      ...drafts,
      newTactics: drafts.newTactics.map((n) =>
        n.tempId === tempId ? { ...n, text } : n,
      ),
    });
  }

  const visibleExisting = tactics.filter(
    (t) => !drafts.deletedTactics.includes(t.linkId),
  );

  return (
    <section className="call-card__section">
      <div className="call-card__section-head">
        <h3 className="call-card__section-title">Тактики диагноза</h3>
        {isEditing && (
          <button
            type="button"
            className="call-card__btn-edit"
            onClick={addTactic}
          >
            + Добавить тактику
          </button>
        )}
      </div>

      {!isEditing && visibleExisting.length === 0 && (
        <p className="call-card__section-empty">Тактики не заданы</p>
      )}

      {/* Существующие тактики */}
      {visibleExisting.map((t) => {
        const draftText = drafts.drafts[t.linkId]?.text ?? t.text;
        return (
          <div key={t.linkId} className="call-card__field">
            <div className="call-card__field-head">
              <label className="call-card__field-label">Тактика</label>
              {isEditing && (
                <button
                  type="button"
                  className="call-card__btn-remove"
                  onClick={() => removeTactic(t.linkId)}
                >
                  Удалить
                </button>
              )}
            </div>
            {isEditing ? (
              <textarea
                className="call-card__textarea"
                rows={3}
                value={draftText}
                onChange={(e) => updateDraft(t.linkId, e.target.value)}
                placeholder="Текст тактики…"
              />
            ) : (
              <p className="call-card__text">{t.text || "—"}</p>
            )}
          </div>
        );
      })}

      {/* Новые тактики (только в режиме редактирования) */}
      {isEditing &&
        drafts.newTactics.map((n) => (
          <div key={n.tempId} className="call-card__field">
            <div className="call-card__field-head">
              <label className="call-card__field-label">Новая тактика</label>
              <button
                type="button"
                className="call-card__btn-remove"
                onClick={() => removeTactic(n.tempId)}
              >
                Удалить
              </button>
            </div>
            <textarea
              className="call-card__textarea"
              rows={3}
              value={n.text}
              onChange={(e) => updateNewTactic(n.tempId, e.target.value)}
              placeholder="Текст тактики…"
            />
          </div>
        ))}
    </section>
  );
}
