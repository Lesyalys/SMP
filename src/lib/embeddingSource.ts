// src/lib/embeddingSource.ts
/**
 * Текст шаблона, по которому считается эмбеддинг.
 * Порядок полей фиксирован: менять его можно только вместе с полным
 * пересчётом таблицы disease_template_embeddings.
 */
import type { DiseaseTemplateFull } from "../types/db.ts";

/** Поля шаблона, участвующие в эмбеддинге. */
export const EMBEDDING_SOURCE_FIELDS = [
  "COMPLAINTS",
  "ANAMNESIS",
  "OBJECTIVELY",
  "LOCAL_STATUS",
] as const;

/** Склейка непустых полей шаблона в один текст. */
export function buildEmbeddingSourceText(
  template: Partial<Pick<DiseaseTemplateFull, EmbeddingSourceField>>,
): string {
  return EMBEDDING_SOURCE_FIELDS.map((field) =>
    String(template[field] ?? "").trim(),
  )
    .filter(Boolean)
    .join("\n\n");
}

/** Поле шаблона, участвующее в эмбеддинге. */
export type EmbeddingSourceField = (typeof EMBEDDING_SOURCE_FIELDS)[number];

/** Есть ли у шаблона текст для эмбеддинга. */
export function hasEmbeddingSource(
  template: Partial<DiseaseTemplateFull>,
): boolean {
  return buildEmbeddingSourceText(template) !== "";
}
