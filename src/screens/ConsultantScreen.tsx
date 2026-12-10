// src/screens/ConsultantScreen.tsx
import ScreenHeader from "../components/layout/ScreenHeader.tsx";
import SearchInput from "../components/ui/SearchInput.tsx";
import ConsultantExamples from "./consultant/ConsultantExamples.tsx";
import ConsultantResults from "./consultant/ConsultantResults.tsx";
import { useConsultantSearch } from "../hooks/useConsultantSearch.ts";

type Props = {
  onBack: () => void;
  onOpenCard?: (icd10Id: number) => void;
};

/** Экран AI-консультанта: подбор карты по описанию жалоб/анамнеза. */
export default function ConsultantScreen({ onBack, onOpenCard }: Props) {
  const { query, setQuery, results, loading, search } = useConsultantSearch();

  return (
    <main className="call-card">
      <ScreenHeader
        icon="✦"
        onBack={onBack}
        section="AI Консультант"
        subtitle="Опишите жалобы и анамнез — найду подходящие карты из базы"
        title="Подбор карты"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void search(query);
          }}
        >
          <SearchInput
            label="Поиск по описанию"
            onChange={setQuery}
            placeholder="Например: боль в горле, температура 38"
            value={query}
          />
        </form>
      </ScreenHeader>

      <div className="call-card__body">
        {results === null && !loading ? (
          <ConsultantExamples onPick={(text) => void search(text)} />
        ) : (
          <ConsultantResults
            loading={loading}
            onOpenCard={(icd10Id) => onOpenCard?.(icd10Id)}
            results={results ?? []}
          />
        )}
      </div>
    </main>
  );
}
