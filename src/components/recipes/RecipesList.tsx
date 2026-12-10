// src/components/recipes/RecipesList.tsx
import { EmptyText } from "../ui/Text.tsx";
import { medicationsWithRecipe } from "../../lib/recipe.ts";
import type { MedicationView } from "../../types/view.ts";

/** Список выписанных рецептов по препаратам карты. */
export default function RecipesList({
  items,
}: {
  items: MedicationView[];
}) {
  const rows = medicationsWithRecipe(items);

  if (rows.length === 0) {
    return <EmptyText text="Рецепты не выписаны" />;
  }

  return (
    <ul className="space-y-2">
      {rows.map((med) => (
        <li
          className="rounded-xl border border-slate-100 bg-[#f7f9fa] px-4 py-3"
          key={med.id}
        >
          <p className="whitespace-pre-wrap font-serif text-[14px] italic text-[#173653]">
            {med.recipe}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            {med.name}
            {med.unit ? ` · ${med.unit}` : ""}
          </p>
        </li>
      ))}
    </ul>
  );
}