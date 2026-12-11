// src/types/chat.ts
/** Чат ассистента: сообщения диалога и ответ RAG-поиска по базе. */
import type { ConsultantResult } from "./db.ts";

/** Роль участника диалога. */
export type ChatRole = "user" | "assistant";

/** Сообщение чата ассистента. */
export type ChatMessage = {
  id: string;
  role: ChatRole;
  text: string;
  /** Время отправки в формате ISO. */
  createdAt: string;
  /** Карты, найденные функцией БД; пустой массив — поиск ещё не вернул совпадений. */
  results: ConsultantResult[];
  /** Признак ошибки запроса: сообщение не доставлено. */
  failed?: boolean;
};

/** Ответ функции БД (RAG-поиск по жалобам, анамнезу, наименованию). */
export type AssistantReply = {
  /** Текст ответа ассистента; может отсутствовать, если есть только совпадения. */
  text?: string | null;
  /** Найденные карты. */
  results: ConsultantResult[];
  /** Текст ошибки, если запрос к функции БД не удался. */
  error?: string;
};