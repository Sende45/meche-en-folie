
"use client";

import { useFormStatus } from "react-dom";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  Minus,
  Plus,
  Trash2,
  LoaderCircle,
} from "lucide-react";

import { updateItem } from "@/app/actions/shop";

type CartQuantityProps = {
  variantId: string;
  quantity: number;
  stock: number;
};

function QuantityControls({
  quantity,
  stock,
}: {
  quantity: number;
  stock: number;
}) {
  const { pending } = useFormStatus();
  const reduceMotion = useReducedMotion();

  return (
    <div className="flex flex-wrap items-center gap-4">

      {/* SÉLECTEUR DE QUANTITÉ */}
      <div className="inline-flex items-center overflow-hidden rounded-full border border-[#d5dfd9] bg-white">

        <motion.button
          type="submit"
          name="quantity"
          value={Math.max(0, quantity - 1)}
          disabled={pending}
          aria-label="Diminuer la quantité"
          whileTap={
            reduceMotion ? undefined : { scale: 0.85 }
          }
          className="flex h-10 w-10 items-center justify-center text-brand transition-colors hover:bg-[#e3ece7] disabled:opacity-40"
        >
          <Minus size={16} />
        </motion.button>

        <div
          className="flex min-w-10 items-center justify-center"
          aria-live="polite"
        >
          {pending ? (
            <LoaderCircle
              size={16}
              className="animate-spin text-brand"
            />
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={quantity}
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, y: 8 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  reduceMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: -8 }
                }
                transition={{
                  duration: reduceMotion ? 0 : 0.15,
                }}
                className="text-sm font-bold tabular-nums"
              >
                {quantity}
              </motion.span>
            </AnimatePresence>
          )}
        </div>

        <motion.button
          type="submit"
          name="quantity"
          value={quantity + 1}
          disabled={pending || quantity >= stock}
          aria-label="Augmenter la quantité"
          whileTap={
            reduceMotion ? undefined : { scale: 0.85 }
          }
          className="flex h-10 w-10 items-center justify-center text-brand transition-colors hover:bg-[#e3ece7] disabled:opacity-40"
        >
          <Plus size={16} />
        </motion.button>

      </div>

      {/* SUPPRESSION */}
      <motion.button
        type="submit"
        name="quantity"
        value={0}
        disabled={pending}
        whileTap={
          reduceMotion ? undefined : { scale: 0.95 }
        }
        className="inline-flex items-center gap-2 text-xs font-medium text-[#52615a] transition-colors hover:text-red-600 disabled:opacity-40"
      >
        <Trash2 size={16} />
        Retirer
      </motion.button>

      {quantity >= stock && (
        <span className="w-full text-xs text-amber-700">
          Quantité maximale disponible atteinte.
        </span>
      )}

    </div>
  );
}

export function CartQuantity({
  variantId,
  quantity,
  stock,
}: CartQuantityProps) {
  return (
    <form action={updateItem}>
      <input
        type="hidden"
        name="variantId"
        value={variantId}
      />

      <QuantityControls
        quantity={quantity}
        stock={stock}
      />
    </form>
  );
}
