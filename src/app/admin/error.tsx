"use client";

import { useEffect } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Erreur administration :", error);
  }, [error]);

  return (
    <div className="flex min-h-[350px] flex-col items-center justify-center gap-5 rounded-2xl bg-white p-8 text-center">

      <AlertCircle
        size={48}
        className="text-red-500"
      />

      <h2 className="text-xl! text-[#12402f]">
        Impossible de charger cette page
      </h2>

      <p className="max-w-md text-sm text-[#52615a]">
        Une erreur est survenue lors de la
        récupération des données.
        Veuillez réessayer.
      </p>

      {process.env.NODE_ENV === "development" && (
        <p className="break-all text-xs text-red-600">
          {error.message}
        </p>
      )}

      <button
        type="button"
        onClick={() => reset()}
        className="btn"
      >
        <RefreshCw size={18} />
        Réessayer
      </button>

    </div>
  );
}