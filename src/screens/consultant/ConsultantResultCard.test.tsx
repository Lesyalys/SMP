// src/screens/consultant/ConsultantResultCard.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ConsultantResultCard from "./ConsultantResultCard.tsx";
import type { ConsultantResult } from "../../types/db.ts";

const result: ConsultantResult = {
  templateId: 1,
  similarity: 0.873,
  complaints: "Боль в горле",
  anamnesis: "Постепенное начало",
  objectively: null,
  localStatus: null,
  mkbCode: "J03",
  mkbName: "Острый тонзиллит",
  icd10Id: 42,
  idParent: "10",
  recCode: "01.02",
};

describe("ConsultantResultCard", () => {
  it("показывает код, название и проценты", () => {
    render(<ConsultantResultCard onOpenCard={vi.fn()} result={result} />);
    expect(screen.getByText("J03")).toBeInTheDocument();
    expect(screen.getByText("Острый тонзиллит")).toBeInTheDocument();
    expect(screen.getByText("87%")).toBeInTheDocument();
  });

  it("показывает фрагменты жалоб и анамнеза", () => {
    render(<ConsultantResultCard onOpenCard={vi.fn()} result={result} />);
    expect(screen.getByText(/Боль в горле/)).toBeInTheDocument();
    expect(screen.getByText(/Постепенное начало/)).toBeInTheDocument();
  });

  it("открывает карту по коду ICD10", async () => {
    const onOpenCard = vi.fn();
    render(<ConsultantResultCard onOpenCard={onOpenCard} result={result} />);
    await userEvent.click(screen.getByRole("button"));
    expect(onOpenCard).toHaveBeenCalledWith(42);
  });

  it("не открывает карту без icd10Id", async () => {
    const onOpenCard = vi.fn();
    render(
      <ConsultantResultCard
        onOpenCard={onOpenCard}
        result={{ ...result, icd10Id: null }}
      />,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(onOpenCard).not.toHaveBeenCalled();
  });
});
