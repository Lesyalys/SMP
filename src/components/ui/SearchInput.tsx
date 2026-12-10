// src/components/ui/SearchInput.tsx
type Props = {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  label?: string;
  onClear?: () => void;
};

/** Поле поиска в шапке экрана (классы call-card__search*). */
export default function SearchInput({
  value,
  onChange,
  placeholder,
  label = "Поиск",
  onClear,
}: Props) {
  return (
    <label className="call-card__search">
      <input
        aria-label={label}
        className="call-card__search-input"
        placeholder={placeholder}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          aria-label="Очистить поиск"
          className="call-card__search-clear"
          onClick={() => (onClear ? onClear() : onChange(""))}
          type="button"
        >
          ×
        </button>
      )}
    </label>
  );
}