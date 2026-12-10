// src/screens/call-card/CallCardRecipesSection.tsx
import CardSection from "../../components/ui/CardSection.tsx";
import NarcoticForm from "../../components/recipes/NarcoticForm.tsx";
import { EmptyText } from "../../components/ui/Text.tsx";
import { medicationsWithRecipe } from "../../lib/recipe.ts";
import type { MedicationView } from "../../types/view.ts";

type Props = {
  medications: MedicationView[];
  mkbCode: string | null;
  mkbName: string | null;
};

/** Секция «Рецепты»: бланки учёта НС/ПВ по препаратам с рецептом. */
export default function CallCardRecipesSection({
  medications,
  mkbCode,
  mkbName,
}: Props) {
  const rows = medicationsWithRecipe(medications);

  return (
    <CardSection
      icon="💊"
      subtitle="Бланки учёта НС/ПВ по данному вызову"
      title="Рецепты"
    >
      {rows.length === 0 ? (
        <EmptyText text="Рецепты не выписаны" />
      ) : (
        <div className="call-card__recipe-list">
          {rows.map((med) => (
            <NarcoticForm
              key={med.id}
              mkbCode={mkbCode}
              mkbName={mkbName}
              recipe={med.recipe}
            />
          ))}
        </div>
      )}
    </CardSection>
  );
}