// src/lib/chat.ts
/** Чистые функции чата ассистента: сборка сообщений и проверка запроса. */
import { makeTempId } from "./id.ts";
import { MIN_ASSISTANT_LENGTH } from "./constants.ts";
import type { AssistantReply, ChatMessage } from "../types/chat.ts";

/** Приветствие ассистента: показывается до первого сообщения пользователя. */
export const ASSISTANT_GREETING =
  "Опишите жалобы, анамнез или предположительное наименование — подберу подходящие карты СМП из базы.";

/** Текст, которым помечается сообщение-ответ при ошибке функции БД. */
export const ASSISTANT_ERROR_TEXT =
  "Не удалось выполнить поиск по базе. Попробуйте ещё раз.";

/** Запрос пригоден к отправке: не пустой и не короче минимальной длины. */
export function isAssistantQueryValid(text: string): boolean {
  return text.trim().length >= MIN_ASSISTANT_LENGTH;
}

/** Сообщение пользователя. */
export function createUserMessage(text: string): ChatMessage {
  return {
    id: makeTempId("user"),
    role: "user",
    text: text.trim(),
    createdAt: new Date().toISOString(),
    results: [],
  };
}

/** Ответ ассистента из результата функции БД. */
export function createAssistantMessage(reply: AssistantReply): ChatMessage {
  const failed = reply.error !== undefined;
  return {
    id: makeTempId("assistant"),
    role: "assistant",
    text: failed
      ? reply.error?.trim() || ASSISTANT_ERROR_TEXT
      : (reply.text ?? "").trim(),
    createdAt: new Date().toISOString(),
    results: reply.results ?? [],
    ...(failed ? { failed: true } : {}),
  };
}
