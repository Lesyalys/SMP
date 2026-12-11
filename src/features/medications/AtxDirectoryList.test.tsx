// src/features/medications/AtxDirectoryList.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import AtxDirectoryList from "./AtxDirectoryList.tsx";
import type { AtxDirectoryGroup } from "../../lib/atxDirectory.ts";
import type { AtxAmbulanceFull } from "../../types/db.ts";

function row(overrides: Partial<AtxAmbulanceFull>): AtxAmbulanceFull {
  return {
    ID: 1,
    NAME: null,
    UNIT: null,
    CONTENT: null,
    RECIPE: null,
    ATX_ID: null,
    PARENT_RECID: null,
    LEVEL: 2,
    АТХ: null,
    RECOMMENDATIONS: null,
    ...overrides,
  };
}

const group: AtxAmbulanceFull = row({ ID: 100, NAME: "Анальгетики", LEVEL: 1 });
const leaf: AtxAmbulanceFull = row({
  ID: 1,
  NAME: "Панадол",
  UNIT: "таб",
  CONTENT: "500 мг",
  RECIPE: "Sol. № 2",
  PARENT_RECID: 100,
  RECOMMENDATIONS: "Sol. № 1",
});

const groups: AtxDirectoryGroup[] = [{ group, items: [leaf] }];

const baseProps = {
  loading: false,
  searching: false,
  groups,
  searchResults: [] as AtxAmbulanceFull[],
  expanded: new Set<number>(),
  onToggleGroup: vi.fn(),
};

describe("AtxDirectoryList", () => {
  it("показывает загрузку", () => {
    render(<AtxDirectoryList {...baseProps} loading />);
    expect(screen.getByText("Загрузка препаратов…")).toBeInTheDocument();
  });

  it("сворачивает группы без раскрытия", () => {
    render(<AtxDirectoryList {...baseProps} />);
    expect(screen.getByText("Анальгетики")).toBeInTheDocument();
    expect(screen.queryByText("Панадол")).not.toBeInTheDocument();
  });

  it("показывает препараты раскрытой группы", () => {
    render(<AtxDirectoryList {...baseProps} expanded={new Set([100])} />);
    expect(screen.getByText("Панадол")).toBeInTheDocument();
    expect(screen.getByText(/таб · 500 мг/)).toBeInTheDocument();
    expect(screen.getByText("Sol. № 2")).toBeInTheDocument();
  });

  it("переключает группу по клику", async () => {
    const onToggleGroup = vi.fn();
    render(<AtxDirectoryList {...baseProps} onToggleGroup={onToggleGroup} />);

    await userEvent.click(screen.getByRole("button"));
    expect(onToggleGroup).toHaveBeenCalledWith(100);
  });

  it("в режиме поиска показывает плоский список", () => {
    render(
      <AtxDirectoryList {...baseProps} searchResults={[leaf]} searching />,
    );
    expect(screen.getByText("Панадол")).toBeInTheDocument();
    expect(screen.queryByText("Анальгетики")).not.toBeInTheDocument();
  });

  it("пустой результат поиска", () => {
    render(<AtxDirectoryList {...baseProps} searching />);
    expect(screen.getByText("Ничего не найдено")).toBeInTheDocument();
  });
});
