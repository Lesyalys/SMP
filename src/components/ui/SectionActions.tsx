// src/components/ui/SectionActions.tsx
type EditProps = {
  isEditing: false;
  saving?: never;
  onSave?: never;
  onCancel?: never;
  onStartEditing: () => void;
};

type SaveProps = {
  isEditing: true;
  saving: boolean;
  onSave: () => void;
  onCancel: () => void;
  onStartEditing?: never;
};

type Props = EditProps | SaveProps;

/** Кнопки секции: «Режим редактирования» либо «Сохранить / Отмена». */
export default function SectionActions(props: Props) {
  if (!props.isEditing) {
    return (
      <button
        className="call-card__btn-edit"
        onClick={props.onStartEditing}
        type="button"
      >
        Режим редактирования
      </button>
    );
  }

  return (
    <>
      <button
        className="call-card__btn-save"
        disabled={props.saving}
        onClick={props.onSave}
        type="button"
      >
        {props.saving ? "Сохранение…" : "Сохранить"}
      </button>
      <button
        className="call-card__btn-cancel"
        disabled={props.saving}
        onClick={props.onCancel}
        type="button"
      >
        Отмена
      </button>
    </>
  );
}
