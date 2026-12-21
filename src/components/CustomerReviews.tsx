import { Star, Quote } from "lucide-react";

import { db } from "@/lib/db";
import { FadeIn } from "@/components/animations/FadeIn";

export async function CustomerReviews() {
  const reviews = await db.review.findMany({
    where: {
      published: true,
      rating: {
        gte: 1,
        lte: 5,
      },
    },
    include: {
      user: {
        select: { name: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 6,
  });

  if (!reviews.length) return null;

  return (
    <section className="flex flex-col gap-8 py-12">
      <FadeIn>
        <div className="flex flex-col gap-3 text-center">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#9a7945]">
            Vos expériences
          </span>

          <h2>Elles nous font confiance</h2>

          <p className="muted">
            Découvrez les témoignages de nos clientes.
          </p>
        </div>
      </FadeIn>

      <div className="grid grid-cols-1! gap-5 md:grid-cols-2! lg:grid-cols-3!">
        {reviews.map((review, index) => (
          <FadeIn
            key={review.id}
            delay={index * 0.06}
            className="h-full"
          >
            <article className="flex h-full flex-col gap-5 rounded-2xl border border-[#d5dfd9] bg-white p-6">
              <Quote
                size={30}
                className="text-gold"
              />

              <div
                className="flex gap-1"
                aria-label={`${review.rating} étoiles sur 5`}
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={17}
                    aria-hidden="true"
                    className={
                      i < review.rating
                        ? "fill-[#c5a572] text-[#c5a572]"
                        : "text-[#d5dfd9]"
                    }
                  />
                ))}
              </div>

              <p className="flex-1 text-sm leading-relaxed text-[#52615a]">
                {review.comment}
              </p>

              <div className="border-t border-[#d5dfd9] pt-4">
                <strong className="text-sm text-brand">
                  {review.user.name.trim().split(/\s+/)[0]}
                </strong>

                <p className="text-xs text-[#52615a]">
                  Cliente
                </p>
              </div>
            </article>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}