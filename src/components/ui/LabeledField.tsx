// src/components/ui/LabeledField.tsx
type BaseProps = {
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  required?: boolean;
  hint?: string;
};

type InputProps = BaseProps & {
  multiline?: false;
  type?: "text" | "search";
};

type TextareaProps = BaseProps & {
  multiline: true;
  rows?: number;
  serif?: boolean;
};

export type LabeledFieldProps = InputProps | TextareaProps;

/** Подписанное поле ввода (или textarea) для форм. */
export default function LabeledField(props: LabeledFieldProps) {
  const { label, value, onChange, placeholder, required, hint } = props;
  const inputClass =
    "mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[14px] outline-none focus:border-[#356181]";

  return (
    <label className="block text-[12px] text-slate-500">
      {label}
      {required && " *"}
      {props.multiline ? (
        <textarea
          rows={props.rows ?? 3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`${inputClass}${props.serif ? " font-serif italic" : ""}`}
        />
      ) : (
        <input
          type={props.type ?? "text"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={inputClass}
        />
      )}
      {hint && <span className="mt-1 block text-[11px] text-slate-400">{hint}</span>}
    </label>
  );
}