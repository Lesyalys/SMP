// src/lib/chatStorage.ts
/** Сохранение диалога ассистента в sessionStorage, чтобы он пережил переход к карте и возврат назад. */
import type { ChatMessage } from "../types/chat.ts";

/** Ключ диалога в sessionStorage. */
export const CHAT_STORAGE_KEY = "medic.assistant.chat";

/** Проверка, что запись из хранилища похожа на сообщение чата. */
function isChatMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    (item.role === "user" || item.role === "assistant") &&
    typeof item.text === "string" &&
    typeof item.createdAt === "string" &&
    Array.isArray(item.results)
  );
}

/** Прочитать сохранённый диалог; при отсутствии или ошибке — пустой список. */
export function loadChatMessages(): ChatMessage[] {
  try {
    const raw = sessionStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isChatMessage);
  } catch {
    return [];
  }
}

/** Сохранить диалог; пустой список удаляет запись из хранилища. */
export function saveChatMessages(messages: ChatMessage[]): void {
  try {
    if (!messages.length) {
      sessionStorage.removeItem(CHAT_STORAGE_KEY);
      return;
    }
    sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
  } catch {
    // Хранилище недоступно — диалог остаётся только в памяти экрана.
  }
}

/** Очистить сохранённый диалог. */
export function clearChatMessages(): void {
  try {
    sessionStorage.removeItem(CHAT_STORAGE_KEY);
  } catch {
    // Хранилище недоступно — чистить нечего.
  }
}
