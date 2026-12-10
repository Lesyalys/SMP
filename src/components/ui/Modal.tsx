// src/components/ui/Modal.tsx
import type { ReactNode } from "react";

type Props = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Показывать модалку (false → ничего не рендерим). */
  open?: boolean;
  /** Подвал с кнопками. */
  footer?: ReactNode;
  /** Ширина панели (по умолчанию max-w-lg). */
  size?: "md" | "lg" | "xl";
  align?: "center" | "bottom";
};

/** Модальная панель поверх затемнённого фона. */
export default function Modal({
  title,
  onClose,
  children,
  open = true,
  footer,
  size = "lg",
  align = "center",
}: Props) {
  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 z-100 flex bg-black/40 p-4 ${
        align === "bottom"
          ? "items-end justify-center sm:items-center"
          : "items-center justify-center"
      }`}
    >
      <div
        className={`w-full rounded-2xl bg-white p-5 shadow-xl ${
          size === "md" ? "max-w-sm" : size === "lg" ? "max-w-lg" : "max-w-2xl"
        }`}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-[16px] font-extrabold">{title}</h3>
          <button
            aria-label="Закрыть"
            className="text-slate-500 hover:text-slate-700"
            onClick={onClose}
            type="button"
          >
            ✕
          </button>
        </div>
        {children}
        {footer}
      </div>
    </div>
  );
}
