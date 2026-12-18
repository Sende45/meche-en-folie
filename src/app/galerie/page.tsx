
import Link from "next/link";

import {
  Sparkles,
  Heart,
  Star,
  ArrowRight,
  Quote,
} from "lucide-react";

import { db } from "@/lib/db";
import { GalleryGrid } from "@/components/GalleryGrid";

export default async function Gallery() {
  const [photos, reviews] = await Promise.all([
    db.galleryPhoto.findMany({
      orderBy: {
        createdAt: "desc",
      },
    }),

    db.review.findMany({
      where: {
        published: true,
      },
      include: {
        user: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 30,
    }),
  ]);

  const clients = photos
    .filter((photo) => photo.kind === "CLIENTE")
    .map(({ id, url, caption }) => ({
      id,
      url,
      caption,
    }));

  const partners = photos
    .filter((photo) => photo.kind === "PARTENAIRE")
    .map(({ id, url, caption }) => ({
      id,
      url,
      caption,
    }));

  return (
    <div className="flex flex-col gap-8 pb-16">

      {/* BANNIÈRE GALERIE */}

      <section className="relative isolate mt-6 overflow-hidden rounded-3xl bg-[#12402f] px-6 py-14 text-center md:px-12 md:py-20">

        {/* DÉCORATION */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border border-white/10"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full border border-[#c5a572]/25"
        />

        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center gap-5">

          <Sparkles
            size={30}
            className="text-[#c5a572] motion-safe:animate-pulse"
          />

          <span className="text-xs font-semibold uppercase tracking-[0.3em] text-[#c5a572]">

            The Beauty Community

          </span>

          <h1 className="m-0! text-4xl! leading-tight! text-white! md:text-6xl!">

            Elles nous font confiance.

          </h1>

          <div className="h-[2px] w-20 bg-[#c5a572]" />

          <p className="max-w-xl text-base leading-relaxed text-white/80 md:text-lg">

            Des femmes, des styles, une beauté unique.
            Découvrez celles qui font vivre
            l'univers Mèches en Folie.

          </p>

        </div>

      </section>

      {/* NOS CLIENTES */}

      <GalleryGrid
        title="Nos clientes"
        photos={clients}
      />

      {/* PARTENAIRES ET PERSONNALITÉS */}

      <GalleryGrid
        title="Partenaires et personnalités"
        photos={partners}
      />

      {photos.length === 0 && (

        <div className="flex flex-col items-center gap-4 rounded-3xl border border-[#d5dfd9] bg-white px-6 py-16 text-center">

          <Heart
            size={40}
            className="text-[#c5a572]"
          />

          <h2 className="text-2xl! text-[#12402f]">

            Notre galerie arrive bientôt

          </h2>

          <p className="text-sm text-[#52615a]">

            Retrouvez prochainement les plus beaux
            looks de notre communauté.

          </p>

        </div>

      )}

      {/* AVIS CLIENTES */}

      <section className="flex flex-col gap-8 border-t border-[#d5dfd9] py-12">

        <div className="flex flex-col items-center gap-4 text-center">

          <Heart
            size={28}
            className="text-[#c5a572] motion-safe:animate-pulse"
          />

          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#947647]">

            Vos expériences

          </span>

          <h2 className="m-0! text-3xl! text-[#12402f] md:text-4xl!">

            Avis clientes

          </h2>

          <p className="text-sm text-[#52615a]">

            Votre satisfaction est notre plus belle récompense.

          </p>

        </div>

        {reviews.length === 0 ? (

          <div className="rounded-2xl border border-[#d5dfd9] bg-white p-10 text-center">

            <p className="text-[#52615a]">

              Les premiers avis apparaîtront ici.

            </p>

          </div>

        ) : (

          <div className="grid grid-cols-1! gap-5 md:grid-cols-2! lg:grid-cols-3!">

            {reviews.map((review) => (

              <article
                key={review.id}
                className="group relative flex flex-col gap-5 rounded-2xl border border-[#d5dfd9] bg-white p-6 shadow-sm transition-all duration-300 motion-safe:hover:-translate-y-2 hover:border-[#c5a572] hover:shadow-xl"
              >

                <Quote
                  size={30}
                  className="text-[#c5a572]"
                />

                <div
                  className="flex gap-1"
                  aria-label={`${review.rating} sur 5`}
                >

                  {Array.from({ length: 5 }).map(
                    (_, index) => (

                      <Star
                        key={index}
                        size={18}
                        fill={
                          index < review.rating
                            ? "#c5a572"
                            : "none"
                        }
                        className="text-[#c5a572]"
                      />

                    )
                  )}

                </div>

                <p className="flex-1 text-sm leading-relaxed text-[#52615a]">

                  {review.comment}

                </p>

                <div className="flex items-center gap-3 border-t border-[#d5dfd9] pt-4">

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#e3ece7] font-bold text-[#12402f]">

                    {review.user.name.charAt(0).toUpperCase()}

                  </div>

                  <div className="flex flex-col gap-1">

                    <strong className="text-sm text-[#12402f]">

                      {review.user.name.split(" ")[0]}

                    </strong>

                    <span className="text-xs text-[#52615a]">

                      {review.user.commune}

                    </span>

                  </div>

                </div>

              </article>

            ))}

          </div>

        )}

      </section>

      {/* INVITATION À DÉCOUVRIR LA BOUTIQUE */}

      <section className="relative overflow-hidden rounded-3xl bg-[#12402f] px-6 py-14 text-center md:py-16">

        <div className="relative z-10 flex flex-col items-center gap-5">

          <Sparkles
            size={28}
            className="text-[#c5a572] motion-safe:animate-pulse"
          />

          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#c5a572]">

            Beauty begins with you

          </span>

          <h2 className="m-0! text-3xl! text-white! md:text-4xl!">

            Et si le prochain look était le vôtre ?

          </h2>

          <p className="max-w-lg text-sm leading-relaxed text-white/75">

            Trouvez la coiffure qui vous ressemble
            et révélez toute votre beauté.

          </p>

          <Link
            href="/boutique"
            className="btn gold"
          >

            Découvrir la collection

            <ArrowRight
              size={19}
              className="motion-safe:animate-pulse"
            />

          </Link>

        </div>

      </section>

    </div>
  );
}
