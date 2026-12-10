// src/screens/consultant/ConsultantExamples.tsx
const EXAMPLES = [
  "Боль в горле, температура 38, налет на миндалинах",
  "Боль за грудиной, отдаёт в левую руку, холодный пот",
  "Головная боль, тошнота, давление 180/100",
];

type Props = {
  onPick: (text: string) => void;
};

/** Готовые формулировки жалоб для быстрого старта подбора карты. */
export default function ConsultantExamples({ onPick }: Props) {
  return (
    <div className="space-y-2">
      <p className="text-[12.5px] text-slate-500">Примеры:</p>
      {EXAMPLES.map((example) => (
        <button
          className="block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-[13px] text-[#173653] hover:bg-slate-50"
          key={example}
          onClick={() => onPick(example)}
          type="button"
        >
          {example}
        </button>
      ))}
    </div>
  );
}
