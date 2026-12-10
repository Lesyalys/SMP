// src/components/recipes/types.ts
/** Данные для печати бланка учёта наркотических средств. */
export type NarcoticFormValues = {
  recipe?: string | null;
  mkbCode?: string | null;
  mkbName?: string | null;
  brigadeNumber?: string;
  cardNumber?: string;
  date?: string;
  patientName?: string;
  patientAge?: string;
  doctorName?: string;
  /** Количество прописью. */
  amountWords?: string | null;
  doctorSignature?: string;
};

export const DASH = "—";
