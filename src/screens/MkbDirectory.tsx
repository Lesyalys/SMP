// src/screens/MkbDirectory.tsx — справочное дерево ICD10 без карты
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import CatalogHeader from "../components/layout/CatalogHeader.tsx";
import MkbTreeSection from "../components/tree/MkbTreeSection.tsx";
import { searchIcd10Direct } from "../DB/icd10Tree.ts";
import { useDebouncedSearch } from "../hooks/useDebouncedSearch.ts";
import { useIcd10Tree } from "../hooks/useSmpTree.ts";

/** Экран полного справочника кодов МКБ-10 (только просмотр). */
export default function MkbDirectoryScreen() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const search = useDebouncedSearch(query, searchIcd10Direct);
  const tree = useIcd10Tree({});

  return (
    <main className="call-card">
      <CatalogHeader
        brandBottom="Справочник"
        brandTop="Medic"
        onBack={() => navigate("/")}
        onClear={() => setQuery("")}
        onQueryChange={setQuery}
        query={query}
        subtitle="Полный перечень кодов из справочника МКБ-10"
        title="Справочник кодов МКБ-10"
      >
        <div className="mt-2 flex gap-2">
          <button
            className="call-card__btn-edit"
            onClick={() => navigate("/mkb/editor")}
            type="button"
          >
            Редактировать дерево
          </button>
        </div>
      </CatalogHeader>

      <div className="call-card__body">
        <MkbTreeSection
          hint="Нажмите на класс, чтобы раскрыть подклассы"
          search={search}
          tree={tree}
        />
      </div>
    </main>
  );
}
