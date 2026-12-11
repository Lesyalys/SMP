// src/hooks/useAssistantChat.ts
/** Состояние чата ассистента: сообщения, ожидание ответа, отправка запроса. */
import { useCallback, useState } from "react";
import { askAssistant } from "../DB/assistant.ts";
import {
  createAssistantMessage,
  createUserMessage,
  isAssistantQueryValid,
} from "../lib/chat.ts";
import type { ChatMessage } from "../types/chat.ts";

export function useAssistantChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState(false);

  /** Отправить запрос: возвращает true, если сообщение принято. */
  const send = useCallback(async (text: string) => {
    if (!isAssistantQueryValid(text)) return false;

    setMessages((prev) => [...prev, createUserMessage(text)]);
    setPending(true);
    const reply = await askAssistant(text);
    setMessages((prev) => [...prev, createAssistantMessage(reply)]);
    setPending(false);
    return true;
  }, []);

  /** Очистить диалог. */
  const reset = useCallback(() => {
    setMessages([]);
    setPending(false);
  }, []);

  return { messages, pending, send, reset };
}