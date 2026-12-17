// src/screens/CallCardScreen.tsx
import { useState } from "react";
import EditorLogin from "./EditorLogin.tsx";
import MedicationEditorModal from "../components/medications/MedicationEditorModal.tsx";
import MkbTreeSection from "../components/tree/MkbTreeSection.tsx";
import CallCardHeader from "./call-card/CallCardHeader.tsx";
import CallCardArticle from "./call-card/CallCardArticle.tsx";
import { useCallCardEditor } from "../hooks/useCallCardEditor.ts";
import { useSmpSearch, useSmpTree } from "../hooks/useSmpTree.ts";
import type { Icd10Item } from "../types/db.ts";

type Props = {
  onBack: () => void;
  initialSelected?: Icd10Item | null;
};

/** Экран карты вызова: поиск/дерево кодов СМП и карта диагноза. */
export default function CallCardScreen({ onBack, initialSelected }: Props) {
  const [query, setQuery] = useState("");

  const editor = useCallCardEditor(initialSelected ?? null);
  const search = useSmpSearch(query);
  const tree = useSmpTree({
    onLeafSelect: (item) => void editor.select(item),
  });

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
        query={query}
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
            hint="Дерево кодов, доступных бригадам СМП"
            onSelectResult={(item) => void editor.select(item)}
            search={search}
            tree={tree}
          />
        )}
      </div>
    </main>
  );
}
