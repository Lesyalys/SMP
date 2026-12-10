// src/lib/id.ts
/** Генерация временных идентификаторов черновиков (до сохранения на сервере). */

let counter = 0;

/**
 * Уникальный tempId вида `p-3-1699999999999-a1b2`:
 * префикс + счётчик + время + случайный хвост.
 */
export function makeTempId(prefix: string): string {
  counter += 1;
  const random = Math.random().toString(36).slice(2, 6);
  return `${prefix}-${counter}-${Date.now()}-${random}`;
}
