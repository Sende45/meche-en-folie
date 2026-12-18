
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  RefreshCw,
  Copy,
  Check,
} from "lucide-react";

export function TrackingActions() {
  const router = useRouter();

  const [pending, startTransition] = useTransition();
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const reduceMotion = useReducedMotion();

  function refreshTracking() {
    startTransition(() => {
      router.refresh();
    });
  }

  async function copyTrackingLink() {
    try {
      await navigator.clipboard.writeText(
        window.location.href
      );

      setCopied(true);
      setCopyError(false);
    } catch {
      setCopied(false);
      setCopyError(true);
    }
  }

  return (
    <div className="flex flex-col gap-2">

      <div className="flex flex-wrap gap-2">

        {/* ACTUALISER */}
        <motion.button
          type="button"
          onClick={refreshTracking}
          disabled={pending}
          whileTap={
            reduceMotion
              ? undefined
              : { scale: 0.95 }
          }
          className="btn light"
        >
          <RefreshCw
            size={17}
            className={
              pending
                ? "animate-spin motion-reduce:animate-none"
                : ""
            }
          />

          {pending
            ? "Actualisation..."
            : "Actualiser"}
        </motion.button>

        {/* COPIER */}
        <motion.button
          type="button"
          onClick={copyTrackingLink}
          whileTap={
            reduceMotion
              ? undefined
              : { scale: 0.95 }
          }
          className="btn light"
        >

          {copied ? (
            <Check size={17} />
          ) : (
            <Copy size={17} />
          )}

          {copied
            ? "Lien copié"
            : "Copier le lien"}

        </motion.button>

      </div>

      <span
        aria-live="polite"
        className="text-xs text-[#52615a]"
      >
        {copyError
          ? "Copiez le lien depuis la barre d'adresse."
          : copied
            ? "Votre lien de suivi a été copié."
            : ""}
      </span>

    </div>
  );
}
