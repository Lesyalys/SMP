// src/screens/assistant/AssistantMessage.tsx
/** Пузырь сообщения чата: вопрос пользователя или ответ ассистента. */
import AssistantResults from "./AssistantResults.tsx";
import type { ChatMessage } from "../../types/chat.ts";

type Props = {
  message: ChatMessage;
};

export default function AssistantMessage({ message }: Props) {
  const isUser = message.role === "user";
  const theme = isUser
    ? "assistant-message--user"
    : "assistant-message--assistant";
  const failed = message.failed ? " assistant-message--failed" : "";

  return (
    <div className={`assistant-message ${theme}${failed}`}>
      {message.text && <p className="assistant-message__text">{message.text}</p>}
      {!isUser && <AssistantResults results={message.results} />}
    </div>
  );
}