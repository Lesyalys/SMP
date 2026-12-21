// src/screens/assistant/AssistantMessage.tsx
/** Пузырь сообщения чата: вопрос пользователя или ответ ассистента. */
import AssistantResults from "./AssistantResults.tsx";
import type { ChatMessage } from "../../types/chat.ts";
import type { ConsultantResult } from "../../types/db.ts";

type Props = {
  message: ChatMessage;
  onOpenCard?: (result: ConsultantResult) => void;
};

export default function AssistantMessage({ message, onOpenCard }: Props) {
  const isUser = message.role === "user";
  const theme = isUser
    ? "assistant-message--user"
    : "assistant-message--assistant";
  const failed = message.failed ? " assistant-message--failed" : "";

  return (
    <div className={`assistant-message ${theme}${failed}`}>
      {message.text && (
        <p className="assistant-message__text">{message.text}</p>
      )}
      {!isUser && (
        <AssistantResults onOpenCard={onOpenCard} results={message.results} />
      )}
    </div>
  );
}
