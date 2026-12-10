// src/lib/result.ts
import type { ActionResult } from "../types/db.ts";

/** Успешный результат. */
export const OK: ActionResult = { ok: true };

/** Флаг операции → ActionResult с текстом ошибки при неудаче. */
export function toResult(ok: boolean, error = "Операция не выполнена"): ActionResult {
  return ok ? OK : { ok: false, error };
}

/** Первый неуспешный результат либо OK. */
export function firstError(results: ActionResult[]): ActionResult {
  return results.find((r) => !r.ok) ?? OK;
}
