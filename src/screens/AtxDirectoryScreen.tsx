// src/screens/AtxDirectoryScreen.tsx — справочник препаратов СМП (ATX_AMBULANCE)
import CatalogHeader from "../components/layout/CatalogHeader.tsx";
import AtxDirectoryList from "../features/medications/AtxDirectoryList.tsx";
import { useAtxDirectory } from "../features/medications/useAtxDirectory.ts";

type Props = {
  onBack: () => void;
};

/** Полный справочник таблицы ATX_AMBULANCE: группы АТХ и препараты. */
export default function AtxDirectoryScreen({ onBack }: Props) {
  const atx = useAtxDirectory();

  return (
    <main className="call-card">
      <CatalogHeader
        brandBottom="Препараты"
        brandTop="Medic"
        icon="💊"
        onBack={onBack}
        onClear={() => atx.setQuery("")}
        onQueryChange={atx.setQuery}
        query={atx.query}
        searchPlaceholder="Поиск по названию, МНН, коду АТХ…"
        subtitle="Все записи справочника ATX_AMBULANCE"
        title="Препараты СМП"
      />

      <div className="call-card__body">
        <div className="call-card__list-header">
          <h2 className="call-card__list-title">
            {atx.searching ? "Найдено" : "Группы АТХ"}
          </h2>
          <span className="call-card__list-count">
            {atx.searching ? atx.searchResults.length : atx.groups.length}
          </span>
        </div>
        <p className="call-card__list-hint">
          Препаратов: {atx.totalMedications} · строк в таблице: {atx.totalRows}
        </p>

        <AtxDirectoryList
          expanded={atx.expanded}
          groups={atx.groups}
          loading={atx.loading}
          onToggleGroup={atx.toggleGroup}
          searchResults={atx.searchResults}
          searching={atx.searching}
        />
      </div>
    </main>
  );
}
