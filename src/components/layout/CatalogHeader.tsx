// src/components/layout/CatalogHeader.tsx
type Props = {
  onBack: () => void;
  brandTop: string;
  brandBottom: string;
  title: string;
  subtitle: string;
  query: string;
  onQueryChange: (value: string) => void;
  onClear: () => void;
  searchPlaceholder?: string;
  /** Иконка раздела в правом верхнем углу. */
  icon?: string;
  children?: React.ReactNode;
};

/** Шапка справочников МКБ: навигация назад, заголовок и поиск. */
export default function CatalogHeader({
  onBack,
  brandTop,
  brandBottom,
  title,
  subtitle,
  query,
  onQueryChange,
  onClear,
  searchPlaceholder = "Поиск по коду или названию…",
  icon = "📚",
  children,
}: Props) {
  return (
    <header className="call-header call-card__header">
      <div className="call-card__header-inner">
        <div className="call-card__topbar">
          <button
            aria-label="Назад"
            className="call-card__back"
            onClick={onBack}
            type="button"
          >
            ←
          </button>
          <div className="call-card__brand">
            <p className="call-card__brand-top">{brandTop}</p>
            <p className="call-card__brand-bottom">{brandBottom}</p>
          </div>
          <span className="call-card__doc-icon">{icon}</span>
        </div>

        <h1 className="call-card__title">{title}</h1>
        <p className="call-card__subtitle">{subtitle}</p>

        <label className="call-card__search">
          <input
            aria-label="Поиск по МКБ-10"
            className="call-card__search-input"
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={searchPlaceholder}
            type="search"
            value={query}
          />
          {query && (
            <button
              aria-label="Очистить поиск"
              className="call-card__search-clear"
              onClick={onClear}
              type="button"
            >
              ×
            </button>
          )}
        </label>

        {children}
      </div>
    </header>
  );
}
