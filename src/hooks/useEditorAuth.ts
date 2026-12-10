// src/hooks/useEditorAuth.ts
import { useCallback, useState } from "react";
import { hasActiveSession } from "../DB/session.ts";

/**
 * Доступ к режиму редактирования: без сессии открывает окно входа,
 * после входа действие повторяется.
 */
export function useEditorAuth() {
  const [loginOpen, setLoginOpen] = useState(false);
  const [pending, setPending] = useState<(() => void) | null>(null);

  /** Выполняет действие, только если пользователь аутентифицирован. */
  const runWhenAuthorized = useCallback(async (action: () => void) => {
    if (await hasActiveSession()) {
      action();
      return;
    }
    setPending(() => action);
    setLoginOpen(true);
  }, []);

  const onLoginSuccess = useCallback(() => {
    setLoginOpen(false);
    const action = pending;
    setPending(null);
    action?.();
  }, [pending]);

  const closeLogin = useCallback(() => {
    setPending(null);
    setLoginOpen(false);
  }, []);

  return { loginOpen, runWhenAuthorized, onLoginSuccess, closeLogin };
}
