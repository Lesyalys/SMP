// src/components/layout/ScreenHeader.tsx
import type { ReactNode } from "react";

type Props = {
  onBack: () => void;
  /** Вторая строка логотипа: «Карты СМП», «Справочник», … */
  section: string;
  icon: string;
  title: string;
  subtitle?: string;
  children?: ReactNode;
  backLabel?: string;
};

/** Шапка экрана в стиле вызывной карты. */
export default function ScreenHeader({
  onBack,
  section,
  icon,
  title,
  subtitle,
  children,
  backLabel = "Назад",
}: Props) {
  return (
    <header className="call-header call-card__header">
      <div className="call-card__header-inner">
        <div className="call-card__topbar">
          <button
            aria-label={backLabel}
            className="call-card__back"
            onClick={onBack}
            type="button"
          >
            ←
          </button>
          <div className="call-card__brand">
            <p className="call-card__brand-top">Medic</p>
            <p className="call-card__brand-bottom">{section}</p>
          </div>
          <span className="call-card__doc-icon">{icon}</span>
        </div>

        <h1 className="call-card__title">{title}</h1>
        {subtitle && <p className="call-card__subtitle">{subtitle}</p>}
        {children}
      </div>
    </header>
  );
}