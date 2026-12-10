// src/lib/atxDirectory.ts
/**
 * Каталог препаратов СМП: фильтрация и группировка полной таблицы
 * ATX_AMBULANCE (LEVEL 1 — группа АТХ, LEVEL 2 — препарат).
 */
import type { AtxAmbulanceFull } from "../types/db.ts";

/** Группа АТХ и её препараты. `group === null` — препараты без группы. */
export type AtxDirectoryGroup = {
  group: AtxAmbulanceFull | null;
  items: AtxAmbulanceFull[];
};

/** Нормализация поисковой строки. */
export function normalizeAtxQuery(query: string): string {
  return query.trim().toLowerCase();
}

const ATC_MATCH_FIELDS: Array<(item: AtxAmbulanceFull) => string | null> = [
  (item) => item.NAME,
  (item) => item.CONTENT,
  (item) => item.RECIPE,
  (item) => item.АТХ?.ATC_CODE ?? null,
  (item) => item.АТХ?.ATC_NAME ?? null,
  (item) => item.АТХ?.ATC_NAME_ENG ?? null,
];

/** Совпадает ли строка справочника с поисковым запросом. */
export function matchesAtxQuery(
  item: AtxAmbulanceFull,
  query: string,
): boolean {
  const q = normalizeAtxQuery(query);
  if (!q) return true;
  return ATC_MATCH_FIELDS.some((read) =>
    (read(item) ?? "").toLowerCase().includes(q),
  );
}

/** Отбор строк справочника по запросу. */
export function filterAtxItems(
  items: AtxAmbulanceFull[],
  query: string,
): AtxAmbulanceFull[] {
  const q = normalizeAtxQuery(query);
  if (!q) return items;
  return items.filter((item) => matchesAtxQuery(item, q));
}

/** Узел первого уровня — группа АТХ, всё остальное — препарат. */
function isGroup(item: AtxAmbulanceFull): boolean {
  return item.LEVEL === 1;
}

/**
 * Группирует строки в дерево «группа → препараты».
 * Препараты с отсутствующим родителем попадают в блок без группы.
 */
export function groupAtxItems(items: AtxAmbulanceFull[]): AtxDirectoryGroup[] {
  const leavesByParent = new Map<number, AtxAmbulanceFull[]>();
  const groups: AtxAmbulanceFull[] = [];
  const parentless: AtxAmbulanceFull[] = [];

  for (const item of items) {
    if (isGroup(item)) {
      groups.push(item);
      continue;
    }
    if (item.PARENT_RECID == null) {
      parentless.push(item);
      continue;
    }
    const bucket = leavesByParent.get(item.PARENT_RECID) ?? [];
    bucket.push(item);
    leavesByParent.set(item.PARENT_RECID, bucket);
  }

  const result: AtxDirectoryGroup[] = groups.map((group) => ({
    group,
    items: leavesByParent.get(group.ID) ?? [],
  }));

  // Препараты без родителя или с неизвестной группой не теряем.
  const groupIds = new Set(groups.map((group) => group.ID));
  const orphans = [...parentless];
  for (const [parentId, leaves] of leavesByParent) {
    if (!groupIds.has(parentId)) orphans.push(...leaves);
  }

  if (orphans.length) result.push({ group: null, items: orphans });
  return result;
}

/** Сколько препаратов (LEVEL 2) в списке. */
export function countAtxMedications(items: AtxAmbulanceFull[]): number {
  return items.filter((item) => !isGroup(item)).length;
}

/** Единица измерения и содержимое одной строкой: «мл · 2 мл». */
export function atxDosageLabel(item: AtxAmbulanceFull): string {
  const parts = [item.UNIT, item.CONTENT].filter((part): part is string =>
    Boolean(part && part.trim()),
  );
  return parts.join(" · ");
}
