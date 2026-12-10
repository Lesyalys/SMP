// src/components/MedicationHeader.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import MedicationHeader from "./medications/MedicationHeader.tsx";
import type { MedicationView } from "../types/view.ts";

const medication: MedicationView = {
  id: 3,
  name: "Анальгин",
  content: "500 мг",
  unit: "мл",
  recipe: "Sol. № 2",
  atcCode: "N02BB02",
  atcName: null,
  atcNameEng: null,
  icd10Id: null,
  conditions: [],
};

const baseProps = {
  medication,
  deleted: false,
  isEditing: false,
  onEditMedication: vi.fn(),
  onToggleDelete: vi.fn(),
};

describe("MedicationHeader", () => {
  it("показывает название, АТХ-код и единицу", () => {
    render(<MedicationHeader {...baseProps} />);
    expect(screen.getByText("Анальгин")).toBeInTheDocument();
    expect(screen.getByText("N02BB02")).toBeInTheDocument();
    expect(screen.getByText("мл")).toBeInTheDocument();
  });

  it("без режима редактирования нет кнопок", () => {
    render(<MedicationHeader {...baseProps} />);
    expect(screen.queryByText("Редактировать")).not.toBeInTheDocument();
  });

  it("в режиме редактирования передаёт цель правки", async () => {
    const onEditMedication = vi.fn();
    render(
      <MedicationHeader
        {...baseProps}
        isEditing
        onEditMedication={onEditMedication}
      />,
    );

    await userEvent.click(screen.getByText("Редактировать"));
    expect(onEditMedication).toHaveBeenCalledWith({
      id: 3,
      NAME: "Анальгин",
      UNIT: "мл",
      CONTENT: "500 мг",
      RECIPE: "Sol. № 2",
    });
  });

  it("кнопка удаления не показывается для удалённого препарата", () => {
    render(<MedicationHeader {...baseProps} deleted isEditing />);
    expect(screen.queryByText("Удалить")).not.toBeInTheDocument();
    expect(screen.queryByText("Редактировать")).not.toBeInTheDocument();
    expect(screen.getByText("Восстановить")).toBeInTheDocument();
  });
});
