// src/screens/CallCardScreen.tsx
import { useState } from "react";
import { useToast } from "../components/toast.ts";
import EditorLogin from "./EditorLogin.tsx";
import MedicationEditorModal from "../components/medications/MedicationEditorModal.tsx";
import MkbTreeSection from "../components/tree/MkbTreeSection.tsx";
import MkbNodeFormModal from "../components/tree/MkbNodeFormModal.tsx";
import CallCardHeader from "./call-card/CallCardHeader.tsx";
import CallCardArticle from "./call-card/CallCardArticle.tsx";
import { useCallCardEditor } from "../hooks/useCallCardEditor.ts";
import { useSmpSearch, useSmpTree } from "../hooks/useSmpTree.ts";
import { useSmpTreeEditor } from "../hooks/useSmpTreeEditor.ts";
import type { Icd10Item } from "../types/db.ts";

type Props = {
  onBack: () => void;
  initialSelected?: Icd10Item | null;
};

/** Экран карты вызова: поиск/дерево кодов СМП и карта диагноза. */
export default function CallCardScreen({ onBack, initialSelected }: Props) {
  const { notify } = useToast();
  const [query, setQuery] = useState("");
  const [treeEditing, setTreeEditing] = useState(false);

  const editor = useCallCardEditor(initialSelected ?? null);
  const search = useSmpSearch(query);
  const tree = useSmpTree({
    onLeafSelect: (item) => void editor.select(item),
    expandLeaves: treeEditing,
  });
  const treeEditor = useSmpTreeEditor(tree, notify);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (value.trim()) editor.card.clear();
  };

  return (
    <main className="call-card">
      {editor.auth.loginOpen && (
        <EditorLogin
          onCancel={editor.auth.closeLogin}
          onSuccess={editor.auth.onLoginSuccess}
        />
      )}

      <MedicationEditorModal
        onClose={() => editor.setEditTarget(null)}
        onSaved={() => void editor.medicationSaved()}
        target={editor.editTarget}
      />

      <CallCardHeader
        onBack={onBack}
        onClear={() => handleQueryChange("")}
        onQueryChange={handleQueryChange}
        onToggleTreeEditing={() => setTreeEditing((prev) => !prev)}
        query={query}
        treeEditing={treeEditing}
      />

      <div className="call-card__body">
        {editor.card.selected ? (
          <CallCardArticle
            editor={editor}
            onEditMedication={editor.setEditTarget}
            onPickerClose={() => editor.setPickerOpen(false)}
            onPickerOpen={() => editor.setPickerOpen(true)}
          />
        ) : (
          <MkbTreeSection
            actions={treeEditing ? treeEditor.nodeActions : undefined}
            hint="Дерево кодов, доступных бригадам СМП"
            onCreateRoot={
              treeEditing ? () => treeEditor.openCreateRoot(null) : undefined
            }
            onSelectResult={(item) => void editor.select(item)}
            search={search}
            tree={tree}
          />
        )}
      </div>

      <MkbNodeFormModal {...treeEditor.nodeModal} />
    </main>
  );
}