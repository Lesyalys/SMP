// src/screens/assistant/AssistantComposer.tsx
/** Поле ввода запроса и кнопка отправки. */
import { useState } from "react";
import { isAssistantQueryValid } from "../../lib/chat.ts";

type Props = {
  pending: boolean;
  onSend: (text: string) => Promise<boolean>;
};

export default function AssistantComposer({ pending, onSend }: Props) {
  const [text, setText] = useState("");
  const canSend = !pending && isAssistantQueryValid(text);

  const submit = async () => {
    if (!canSend) return;
    if (await onSend(text)) setText("");
  };

  return (
    <form
      className="assistant-composer"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <div className="assistant-composer__field">
        <textarea
          className="assistant-composer__input"
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void submit();
            }
          }}
          placeholder="Жалобы, анамнез или наименование диагноза…"
          rows={2}
          value={text}
        />
        <button
          className="assistant-composer__send"
          disabled={!canSend}
          type="submit"
        >
          {pending ? "Ищу…" : "Найти"}
        </button>
      </div>
      <p className="assistant-composer__hint">
        Enter — отправить, Shift + Enter — новая строка
      </p>
    </form>
  );
}