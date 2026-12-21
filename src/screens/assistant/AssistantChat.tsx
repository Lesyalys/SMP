// src/screens/assistant/AssistantChat.tsx
/** Лента сообщений чата: приветствие, примеры, сообщения, индикатор поиска. */
import { useEffect, useRef } from "react";
import AssistantExamples from "./AssistantExamples.tsx";
import AssistantMessage from "./AssistantMessage.tsx";
import { ASSISTANT_GREETING } from "../../lib/chat.ts";
import type { ChatMessage } from "../../types/chat.ts";
import type { ConsultantResult } from "../../types/db.ts";

type Props = {
  messages: ChatMessage[];
  pending: boolean;
  onPickExample: (text: string) => void;
  onOpenCard?: (result: ConsultantResult) => void;
};

export default function AssistantChat({
  messages,
  pending,
  onPickExample,
  onOpenCard,
}: Props) {
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, pending]);

  return (
    <div className="assistant-chat">
      <p className="assistant-chat__intro">{ASSISTANT_GREETING}</p>

      {messages.length === 0 ? (
        <AssistantExamples onPick={onPickExample} />
      ) : (
        messages.map((message) => (
          <AssistantMessage
            key={message.id}
            message={message}
            onOpenCard={onOpenCard}
          />
        ))
      )}

      {pending && (
        <div className="assistant-message assistant-message--assistant">
          <span className="assistant-typing" aria-label="Ассистент ищет карты">
            <span className="assistant-typing__dot" />
            <span className="assistant-typing__dot" />
            <span className="assistant-typing__dot" />
          </span>
        </div>
      )}

      <div ref={endRef} />
    </div>
  );
}
