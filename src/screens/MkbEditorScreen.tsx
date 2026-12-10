// src/screens/MkbEditorScreen.tsx — редактор справочного дерева МКБ-10
import { useState } from "react";
import CatalogHeader from "../components/layout/CatalogHeader.tsx";
import MkbTreeSection from "../components/tree/MkbTreeSection.tsx";
import MkbNodeFormModal from "../components/tree/MkbNodeFormModal.tsx";
import { useToast } from "../components/toast.ts";
import { searchIcd10Direct } from "../DB/icd10Tree.ts";
import { useDebouncedSearch } from "../hooks/useDebouncedSearch.ts";
import { useIcd10Tree } from "../hooks/useSmpTree.ts";
import { useIcd10TreeEditor } from "../hooks/useIcd10TreeEditor.ts";
import type { Icd10Item } from "../types/db.ts";

type Props = {
  onBack: () => void;
  onOpenCallCard: (item: Icd10Item) => void;
};

/** Экран редактирования дерева ICD10: создание, правка, скрытие, удаление. */
export default function MkbEditorScreen({ onBack, onOpenCallCard }: Props) {
  const { notify } = useToast();
  const [query, setQuery] = useState("");

  const search = useDebouncedSearch(query, searchIcd10Direct);
  const tree = useIcd10Tree({ expandLeaves: true });
  const editor = useIcd10TreeEditor(tree, notify, onOpenCallCard);

  return (
    <main className="call-card">
      <CatalogHeader
        brandBottom="Редактор"
        brandTop="Medic"
        onBack={onBack}
        onClear={() => setQuery("")}
        onQueryChange={setQuery}
        query={query}
        subtitle="Создание, правка и скрытие узлов справочника МКБ-10"
        title="Редактор дерева МКБ-10"
      >
        <div className="mt-2 flex gap-2">
          <button
            className="call-card__btn-edit"
            onClick={onBack}
            type="button"
          >
            К справочнику
          </button>
        </div>
      </CatalogHeader>

      <div className="call-card__body">
        <MkbTreeSection
          actions={editor.nodeActions}
          hint="Раскройте узел, чтобы добавить дочерний код"
          onCreateRoot={editor.openCreateRoot}
          onSelectResult={editor.openEdit}
          search={search}
          tree={tree}
        />
      </div>

      <MkbNodeFormModal {...editor.nodeModal} />
    </main>
  );
}
