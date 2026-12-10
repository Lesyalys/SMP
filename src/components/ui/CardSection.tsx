// src/components/ui/CardSection.tsx
import type { ReactNode } from "react";
import SectionHeader from "./SectionHeader.tsx";

type Props = {
  icon: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  /** Компактный заголовок (без подвала-разделителя). */
  compact?: boolean;
};

/** Секция карты вызова: заголовок с иконкой/действиями и содержимое. */
export default function CardSection({
  icon,
  title,
  subtitle,
  actions,
  children,
  compact,
}: Props) {
  return (
    <section className="call-card__section--block">
      <SectionHeader
        actions={actions}
        compact={compact}
        icon={icon}
        subtitle={subtitle}
        title={title}
      />
      {children}
    </section>
  );
}