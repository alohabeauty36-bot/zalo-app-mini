import type { InputHTMLAttributes } from "react";

/** Ô nhập có nhãn, dòng nhắc và lỗi ngay bên dưới. */
export function Field({ label, error, help, ...input }: { label: string; error?: string; help?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`field${error ? " wrong" : ""}`}>
      {label}
      <input {...input} aria-invalid={!!error} />
      {error ? <span className="error">{error}</span> : help && <span className="hint">{help}</span>}
    </label>
  );
}
