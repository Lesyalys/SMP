// src/lib/sets.ts
/** Неизменяемые операции над Set (React-состояние не мутируем). */

export function addToSet<T>(source: Set<T>, value: T): Set<T> {
  if (source.has(value)) return source;
  const next = new Set(source);
  next.add(value);
  return next;
}

export function removeFromSet<T>(source: Set<T>, value: T): Set<T> {
  if (!source.has(value)) return source;
  const next = new Set(source);
  next.delete(value);
  return next;
}

export function toggleInSet<T>(source: Set<T>, value: T): Set<T> {
  return source.has(value) ? removeFromSet(source, value) : addToSet(source, value);
}

/** Переключение элемента в массиве: добавляет, если нет, иначе убирает. */
export function toggleInArray<T>(source: T[], value: T): T[] {
  return source.includes(value)
    ? source.filter((x) => x !== value)
    : [...source, value];
}
