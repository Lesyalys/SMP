// src/screens/assistant/AssistantExamples.tsx
/** Примеры описаний для быстрого старта диалога. */
const EXAMPLES = [
  "Боль в горле, температура 38, налёт на миндалинах",
  "Боль за грудиной, отдаёт в левую руку, холодный пот",
  "Головная боль, тошнота, давление 180/100",
];

type Props = {
  onPick: (text: string) => void;
};

export default function AssistantExamples({ onPick }: Props) {
  return (
    <div className="assistant-examples">
      {EXAMPLES.map((example) => (
        <button
          className="assistant-examples__item"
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