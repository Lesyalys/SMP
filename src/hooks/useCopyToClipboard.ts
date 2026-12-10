// src/hooks/useCopyToClipboard.ts
import { useCallback, useEffect, useRef, useState } from "react";
import { copyText } from "../lib/clipboard.ts";

const RESET_MS = 1500;

/** Копирование текста с флагом «скопировано» и автосбросом. */
export function useCopyToClipboard(text: string) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const copy = useCallback(async () => {
    if (!text) return;
    if (await copyText(text)) {
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), RESET_MS);
    }
  }, [text]);

  return { copied, copy };
}