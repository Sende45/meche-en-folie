
"use client";

import { useId, useState } from "react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  Star,
  MessageSquareHeart,
} from "lucide-react";

import { addReview } from "@/app/actions/shop";
import { SubmitButton } from "@/components/SubmitButton";

type ReviewFormProps = {
  orderId: string;
};

const RATING_LABELS: Record<number, string> = {
  1: "Très insatisfaite",
  2: "Insatisfaite",
  3: "Satisfaite",
  4: "Très satisfaite",
  5: "Excellente expérience !",
};

export function ReviewForm({
  orderId,
}: ReviewFormProps) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");

  const commentId = useId();
  const reduceMotion = useReducedMotion();

  const displayedRating = hoverRating || rating;

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-[#d5dfd9] bg-[#f6f8f6] p-5">

      {/* INTRODUCTION */}
      <div className="flex items-start gap-3">

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e3ece7]">

          <MessageSquareHeart
            size={25}
            className="text-brand"
          />

        </div>

        <div className="flex flex-col gap-1">

          <h3 className="m-0! text-lg!">
            Votre avis compte !
          </h3>

          <p className="muted">
            Comment avez-vous trouvé votre expérience
            Mèches en Folie ?
          </p>

        </div>

      </div>

      {/* FORMULAIRE */}
      <form
        action={addReview}
        className="form"
      >
        <input
          type="hidden"
          name="orderId"
          value={orderId}
        />

        {/* ÉTOILES */}
        <fieldset className="m-0 min-w-0 border-0 p-0">

          <legend className="mb-3 text-sm font-semibold text-brand">
            Votre note
          </legend>

          <div
            className="flex flex-wrap items-center gap-2"
            onMouseLeave={() => setHoverRating(0)}
          >

            {[1, 2, 3, 4, 5].map((value) => (
              <label
                key={value}
                onMouseEnter={() => setHoverRating(value)}
                className="relative cursor-pointer rounded-lg"
              >

                <input
                  type="radio"
                  name="rating"
                  value={value}
                  checked={rating === value}
                  onChange={() => setRating(value)}
                  aria-label={`${value} sur 5`}
                  className="peer sr-only"
                  required
                />

                <motion.span
                  whileHover={
                    reduceMotion
                      ? undefined
                      : { scale: 1.2, y: -3 }
                  }
                  whileTap={
                    reduceMotion
                      ? undefined
                      : { scale: 0.85 }
                  }
                  className="flex rounded-lg p-1 peer-focus-visible:ring-2 peer-focus-visible:ring-brand"
                >

                  <Star
                    aria-hidden="true"
                    size={32}
                    strokeWidth={1.5}
                    className={`transition-colors ${
                      value <= displayedRating
                        ? "fill-gold text-gold"
                        : "fill-transparent text-[#b9c5bd]"
                    }`}
                  />

                </motion.span>

              </label>
            ))}

          </div>

          <p
            aria-live="polite"
            className="mt-3 text-sm font-semibold text-brand"
          >
            {RATING_LABELS[displayedRating]}
          </p>

        </fieldset>

        {/* COMMENTAIRE */}
        <label htmlFor={commentId}>
          Votre commentaire
        </label>

        <textarea
          id={commentId}
          name="comment"
          value={comment}
          onChange={(event) =>
            setComment(event.target.value)
          }
          placeholder="Parlez-nous de la qualité de vos mèches, de la livraison ou de votre expérience..."
          minLength={5}
          maxLength={500}
          rows={4}
          required
        />

        <div className="flex flex-wrap items-center justify-between gap-2">

          <span className="text-xs text-[#52615a]">
            5 caractères minimum
          </span>

          <span className="text-xs tabular-nums text-[#52615a]">
            {comment.length} / 500
          </span>

        </div>

        <SubmitButton light>
          Envoyer mon avis
        </SubmitButton>

      </form>

    </div>
  );
}
