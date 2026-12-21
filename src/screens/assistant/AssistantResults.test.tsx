// src/screens/assistant/AssistantResults.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import AssistantResults from "./AssistantResults.tsx";
import type { ConsultantResult } from "../../types/db.ts";

const result: ConsultantResult = {
  templateId: 1,
  similarity: 0.74,
  complaints: "Боль в горле, температура 38",
  anamnesis: "Болеет 3 дня",
  objectively: null,
  localStatus: null,
  mkbCode: "J03.9",
  mkbName: "Острый тонзиллит неуточненный",
  icd10Id: 4256,
  idParent: "4200",
  recCode: "09.02",
};

describe("AssistantResults", () => {
  it("показывает код, название, процент и фрагменты", () => {
    render(<AssistantResults onOpenCard={vi.fn()} results={[result]} />);
    expect(screen.getByText("J03.9")).toBeInTheDocument();
    expect(screen.getByText("Острый тонзиллит неуточненный")).toBeInTheDocument();
    expect(screen.getByText("74%")).toBeInTheDocument();
    expect(screen.getByText(/Боль в горле, температура 38/)).toBeInTheDocument();
    expect(screen.getByText(/Болеет 3 дня/)).toBeInTheDocument();
    expect(screen.getByText("Открыть карту →")).toBeInTheDocument();
  });

  it("открывает карту по клику", async () => {
    const onOpenCard = vi.fn();
    render(<AssistantResults onOpenCard={onOpenCard} results={[result]} />);
    await userEvent.click(screen.getByRole("button"));
    expect(onOpenCard).toHaveBeenCalledWith(result);
  });

  it("не даёт открыть карту без кода ICD10", async () => {
    const onOpenCard = vi.fn();
    render(
      <AssistantResults
        onOpenCard={onOpenCard}
        results={[{ ...result, icd10Id: null }]}
      />,
    );
    expect(screen.getByRole("button")).toBeDisabled();
    expect(screen.queryByText("Открыть карту →")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button"));
    expect(onOpenCard).not.toHaveBeenCalled();
  });
});