// src/components/ui/SectionHeader.tsx
import type { ReactNode } from "react";

type Props = {
  icon: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  compact?: boolean;
};

/** Заголовок секции карты: иконка, название, подпись и кнопки действий. */
export default function SectionHeader({
  icon,
  title,
  subtitle,
  actions,
  compact = false,
}: Props) {
  return (
    <div
      className={`call-card__section-head${compact ? " call-card__section-head--compact" : ""}`}
    >
      <span className="call-card__section-icon">{icon}</span>
      <div className="flex-1">
        <h3 className="call-card__section-title">{title}</h3>
        {subtitle && <p className="call-card__section-sub">{subtitle}</p>}
      </div>
      {actions && <div className="call-card__actions">{actions}</div>}
    </div>
  );
}