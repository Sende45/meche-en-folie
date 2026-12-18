"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton({ children, light }: { children: React.ReactNode; light?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button className={light ? "btn light" : "btn"} disabled={pending}>
      {pending ? "Patientez…" : children}
    </button>
  );
}
