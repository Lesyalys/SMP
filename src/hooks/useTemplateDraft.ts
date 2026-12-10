// src/hooks/useTemplateDraft.ts
import { useCallback, useState } from "react";
import { buildTemplatePatch, templateToDraft } from "../lib/templateDraft.ts";
import type { DiseaseTemplateFull, TemplatePatch } from "../types/db.ts";
import type { TemplateDraft } from "../types/drafts.ts";

/** Черновик общих полей карты: правка локально, патч — при сохранении. */
export function useTemplateDraft(template: DiseaseTemplateFull | null) {
  const [draft, setDraft] = useState<TemplateDraft>(() =>
    templateToDraft(template),
  );

  // Пересчёт черновика при смене шаблона во время рендера (без эффекта) —
  // рекомендованный React-паттерн «adjust state when props change».
  const [source, setSource] = useState(template);
  if (source !== template) {
    setSource(template);
    setDraft(templateToDraft(template));
  }

  const patchDraft = useCallback(
    (patch: Partial<TemplateDraft>) =>
      setDraft((prev) => ({ ...prev, ...patch })),
    [],
  );

  const reset = useCallback(
    () => setDraft(templateToDraft(template)),
    [template],
  );

  const buildPatch = useCallback(
    (): TemplatePatch => buildTemplatePatch(draft, template),
    [draft, template],
  );

  return { draft, patchDraft, reset, buildPatch };
}
