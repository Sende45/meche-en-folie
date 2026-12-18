"use client";

import { useFormStatus } from "react-dom";
import { Trash2, Loader2 } from "lucide-react";
import { deletePhoto } from "@/app/actions/admin";

function DeleteButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="flex w-full items-center justify-center gap-2
        rounded-xl border border-red-200 bg-red-50 px-4 py-3
        text-sm font-semibold text-red-600 transition-all
        hover:bg-red-100 disabled:cursor-not-allowed
        disabled:opacity-50"
    >
      {pending ? (
        <Loader2 size={16} className="animate-spin" />
      ) : (
        <Trash2 size={16} />
      )}

      {pending ? "Suppression..." : "Supprimer"}
    </button>
  );
}

export function DeletePhotoButton({ id }: { id: string }) {
  return (
    <form
      action={deletePhoto}
      onSubmit={(event) => {
        if (
          !window.confirm(
            "Voulez-vous vraiment supprimer cette photo ?"
          )
        ) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <DeleteButton />
    </form>
  );
}