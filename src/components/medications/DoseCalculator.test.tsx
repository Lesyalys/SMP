// src/components/medications/DoseCalculator.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import DoseCalculator from "./DoseCalculator.tsx";

describe("DoseCalculator", () => {
  it("для ампул считает дозу от веса", async () => {
    render(<DoseCalculator doseA={2} doseC={1} unit="амп" />);

    expect(screen.getByPlaceholderText("кг")).toBeInTheDocument();
    expect(
      screen.getByText("Введите вес, чтобы рассчитать дозу"),
    ).toBeInTheDocument();

    await userEvent.type(screen.getByPlaceholderText("кг"), "70");
    expect(screen.getByText("140")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Ребёнок" }));
    expect(screen.getByText("70")).toBeInTheDocument();
  });

  it("для таблеток показывает статическую дозу без веса", async () => {
    render(<DoseCalculator doseA={1} doseC={0.5} unit="таб" />);

    expect(screen.queryByPlaceholderText("кг")).not.toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("таб")).toBeInTheDocument();
    expect(screen.getByText("(фиксированная доза)")).toBeInTheDocument();
    expect(
      screen.getByText("Доза фиксированная и не зависит от веса."),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Ребёнок" }));
    expect(screen.getByText("0.5")).toBeInTheDocument();
  });

  it("для суппозиториев и без типа препарата доза тоже статическая", () => {
    const { rerender } = render(
      <DoseCalculator doseA={2} doseC={null} unit="супп" />,
    );
    expect(screen.queryByPlaceholderText("кг")).not.toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();

    rerender(<DoseCalculator doseA={0.5} doseC={null} unit={null} />);
    expect(screen.queryByPlaceholderText("кг")).not.toBeInTheDocument();
    expect(screen.getByText("0.5")).toBeInTheDocument();
  });

  it("сообщает, если для режима доза не задана", async () => {
    render(<DoseCalculator doseA={1} doseC={null} unit="таб" />);

    await userEvent.click(screen.getByRole("button", { name: "Ребёнок" }));
    expect(
      screen.getByText("Для режима «Ребёнок» доза не задана"),
    ).toBeInTheDocument();
  });
});