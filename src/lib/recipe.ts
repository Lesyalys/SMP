// src/lib/recipe.ts
import type { MedicationView } from "../types/view.ts";

/** Количество ампул/таблеток из текста рецепта (№ 2, 2 амп, 2 таб). */
export function parseAmountFromRecipe(recipe: string | null | undefined): string | null {
  if (!recipe) return null;
  const match =
    recipe.match(/№\s*(\d+)/i) || recipe.match(/(\d+)\s*(?:амп|таб|шт)/i);
  return match?.[1] ?? null;
}

/** Только препараты с заполненным рецептом. */
export function medicationsWithRecipe(items: MedicationView[]): MedicationView[] {
  return items.filter((m) => Boolean(m.recipe && m.recipe.trim()));
}

/** Строка диагноза для бланка: «код — название». */
export function formatDiagnosis(
  mkbCode: string | null | undefined,
  mkbName: string | null | undefined,
): string {
  const code = mkbCode?.trim() ?? "";
  const name = mkbName?.trim() ?? "";
  if (!code && !name) return "";
  if (code && name) return `${code} — ${name}`;
  return code || name;
}