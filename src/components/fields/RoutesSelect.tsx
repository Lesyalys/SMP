// src/components/fields/RoutesSelect.tsx
import { useEffect, useState } from "react";
import { fetchRoutes } from "../../DB/routes.ts";
type Props = {
  /** Значение ROUTES (одна строка справочника путей введения). */
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  disabled?: boolean;
};

/**
 * Выбор пути введения из RPC `get_routes`.
 * Значение, отсутствующее в справочнике, сохраняется как «старое».
 */
export default function RoutesSelect({
  value,
  onChange,
  placeholder = "— Путь введения —",
  disabled,
}: Props) {
  const [options, setOptions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    void fetchRoutes().then((routes) => {
      if (!alive) return;
      setOptions(routes);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <select
      className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-[13px] disabled:opacity-60"
      disabled={disabled || loading}
      onChange={(e) => onChange(e.target.value)}
      value={value}
    >
      <option value="">{loading ? "Загрузка путей…" : placeholder}</option>
      {options.map((route) => (
        <option key={route} value={route}>
          {route}
        </option>
      ))}
      {value && !options.includes(value) && (
        <option value={value}>{value} (старое)</option>
      )}
    </select>
  );
}
