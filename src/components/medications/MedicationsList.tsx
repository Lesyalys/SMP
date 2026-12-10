// src/components/medications/MedicationsList.tsx
import MedicationReadonlyCard from "./MedicationReadonlyCard.tsx";
import { EmptyText } from "../ui/Text.tsx";
import type { MedicationView } from "../../types/view.ts";

/** Читаемый список препаратов карты вызова. */
export default function MedicationsList({
  items,
}: {
  items: MedicationView[];
}) {
  if (items.length === 0) {
    return <EmptyText text="Препараты не найдены" />;
  }

  return (
    <ul className="space-y-2.5">
      {items.map((medication) => (
        <MedicationReadonlyCard key={medication.id} medication={medication} />
      ))}
    </ul>
  );
}