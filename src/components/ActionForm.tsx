"use client";

import { startTransition, useActionState } from "react";
import type { FormState } from "@/app/actions/auth";

type Props = {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  submit: string;
  children: React.ReactNode;
};

export function ActionForm({ action, submit, children }: Props) {
  const [state, dispatch, pending] = useActionState(action, {});

  // onSubmit évite que les champs se vident après une erreur
  return (
    <form
      className="form"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => dispatch(data));
      }}
    >
      {children}
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <button className="btn" disabled={pending}>{pending ? "Patientez…" : submit}</button>
    </form>
  );
}
