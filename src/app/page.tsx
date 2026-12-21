import Link from "next/link";
import {
  ArrowRight,
  Truck,
  ShoppingBag,
  Sparkles,
  ScanFace,
} from "lucide-react";

import { ProductCard } from "@/components/ProductCard";
import { db } from "@/lib/db";
import { FadeIn } from "@/components/animations/FadeIn";
import { HeroCarousel } from "@/components/HeroCarousel";

export default async function Home() {
  const products = await db.product.findMany({
    where: { active: true },
    include: {
      variants: {
        where: { active: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 4,
  });

  const heroTitle = "La qualité au meilleur prix.";

  return (
    <>
      {/* HERO SECTION */}
      <section
        className="hero relative isolate overflow-hidden w-screen! max-w-none! rounded-none! flex! flex-col! items-stretch! justify-start! gap-0! p-0! min-h-0! md:justify-center! md:min-h-[calc(100svh-81px)]!"
        style={{
          marginLeft: "calc(50% - 50vw)",
          marginRight: "calc(50% - 50vw)",
          width: "100vw",
          maxWidth: "none",
          borderRadius: 0,
          boxSizing: "border-box",
        }}
      >
        <div className="relative isolate h-[clamp(320px,110vw,520px)] w-full shrink-0 overflow-hidden md:absolute md:inset-0 md:h-full md:overflow-visible md:isolation-auto">
          <HeroCarousel />
        </div>

        <div
          className="absolute inset-0 -z-10 hidden md:block"
          style={{
            background:
              "linear-gradient(90deg, #0a2b1e 0%, #12402f 30%, rgba(18,64,47,0.95) 40%, rgba(18,64,47,0.55) 55%, rgba(18,64,47,0.10) 80%, transparent 100%)",
          }}
        />

        <div className="hero-content relative z-10 w-full! max-w-none! bg-[#12402f] px-6! py-9! md:w-auto! md:bg-transparent md:px-[6vw]! md:py-16!">

          {/* TITRE ANIMÉ */}
          <h1
            className="hero-animated-title max-w-2xl text-white text-3xl! leading-tight! md:text-5xl! lg:text-6xl!"
            aria-label={heroTitle}
          >
            {heroTitle
              .split(" ")
              .map((word, wordIndex, words) => (
                <span key={wordIndex} aria-hidden="true">
                  <span className="hero-title-word">
                    {Array.from(word).map(
                      (letter, letterIndex) => (
                        <span
                          key={letterIndex}
                          className="hero-title-letter"
                          style={{
                            animationDelay: `${
                              150 +
                              (
                                words
                                  .slice(0, wordIndex)
                                  .join("").length +
                                letterIndex
                              ) * 65
                            }ms`,
                          }}
                        >
                          {letter}
                        </span>
                      )
                    )}
                  </span>

                  {wordIndex < words.length - 1 ? " " : ""}
                </span>
              ))}
          </h1>

          <p className="max-w-lg text-base leading-relaxed text-white/80">
            Révélez votre beauté avec notre collection
            de perruques, mèches et tissages.
            Trouvez le style qui vous ressemble.
          </p>

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap">

            <Link href="/boutique" className="btn gold">
              Découvrir la collection
              <ArrowRight size={18} />
            </Link>

            <Link href="/galerie" className="btn light">
              Nos inspirations
            </Link>

          </div>
        </div>
      </section>

      {/* RACCOURCIS INTERACTIFS */}
      <section className="grid grid-cols-1! gap-5 py-10 sm:grid-cols-2! lg:grid-cols-4! lg:gap-6 lg:py-14">

        {[
          {
            icon: Sparkles,
            title: "Parcours & Biographie",
            text: "Découvrez l'histoire de la marque",
            href: "/a-propos",
          },
          {
            icon: ShoppingBag,
            title: "Mon panier",
            text: "Retrouvez votre sélection",
            href: "/panier",
          },
          {
            icon: Truck,
            title: "Mes livraisons",
            text: "Suivez vos commandes et votre historique",
            href: "/compte/livraisons",
          },
          {
            icon: ScanFace,
            title: "Amy",
            text: "Votre conseillère beauté IA",
            href: "/amy",
          },
        ].map((item, index) => (
          <FadeIn
            key={item.title}
            delay={index * 0.1}
            className="h-full"
          >
            <Link
              href={item.href}
              className="group flex h-full min-h-[210px] cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border border-[#d5dfd9] bg-white px-5 py-8 text-center transition-all duration-300 hover:border-[#12402f]! hover:bg-[#12402f]! hover:shadow-xl motion-safe:hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c5a572]"
            >
              <div
                className="flex size-16 items-center justify-center rounded-full bg-[#e3ece7] transition-colors duration-300 group-hover:bg-white/10 motion-safe:animate-bounce"
                style={{
                  animationDuration: "3.6s",
                  animationDelay: `${index * 0.25}s`,
                }}
              >
                <item.icon
                  size={28}
                  className="text-[#12402f]! transition-colors duration-300 group-hover:text-[#c5a572]!"
                  aria-hidden="true"
                />
              </div>

              <span className="text-sm font-bold text-[#12402f]! transition-colors duration-300 group-hover:text-white!">
                {item.title}
              </span>

              <p className="text-sm leading-relaxed text-[#52615a]! transition-colors duration-300 group-hover:text-[#e3ece7]!">
                {item.text}
              </p>

            </Link>
          </FadeIn>
        ))}
      </section>

      {/* LES TROIS UNIVERS */}
      <section className="flex flex-col gap-10 py-12 md:py-20">

        <FadeIn>
          <div className="flex flex-col items-center gap-4 text-center">

            <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#b29560]">
              The Beauty Edit
            </span>

            <h2 className="text-3xl md:text-5xl">
              Trouvez votre signature.
            </h2>

            <div className="h-[2px] w-16 bg-[#c5a572]" />

            <p className="max-w-xl text-sm leading-relaxed text-[#52615a] md:text-base">
              Une coiffure pour chaque personnalité,
              une beauté qui vous appartient.
            </p>

          </div>
        </FadeIn>

        <div className="grid grid-cols-1! gap-6 sm:grid-cols-3! md:gap-8">

          {[
            {
              title: "Les lisses",
              description: "Élégance intemporelle",
              image:
                "https://res.cloudinary.com/lacnn0m0/image/upload/f_auto/q_auto/Screenshot_20261217_034907_Instagram.jpg",
            },
            {
              title: "Les ondulées",
              description: "Mouvement & glamour",
              image:
                "https://res.cloudinary.com/lacnn0m0/image/upload/f_auto/q_auto/Screenshot_20261217_034847_Instagram.jpg",
            },
            {
              title: "Les bouclées",
              description: "Volume & caractère",
              image:
                "https://res.cloudinary.com/lacnn0m0/image/upload/f_auto/q_auto/Screenshot_20261217_035607_Instagram.jpg",
            },
          ].map((collection, index) => (

            <FadeIn
              key={collection.title}
              delay={index * 0.15}
            >
              <Link
                href="/boutique"
                className="group flex flex-col gap-4 text-center"
              >

                <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-[#e3ece7]">

                  <div
                    role="img"
                    aria-label={collection.title}
                    className="h-full w-full bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
                    style={{
                      backgroundImage: `url('${collection.image}')`,
                      backgroundPosition: "center 30%",
                    }}
                  />

                </div>

                <h3 className="text-xl font-semibold text-[#12402f] transition-colors group-hover:text-[#9a7945] md:text-2xl">
                  {collection.title}
                </h3>

                <p className="text-sm text-[#52615a] md:text-base">
                  {collection.description}
                </p>

              </Link>
            </FadeIn>

          ))}

        </div>

        <FadeIn>
          <div className="flex justify-center pt-4">

            <Link href="/boutique" className="btn">
              Explorer la collection
              <ArrowRight size={18} />
            </Link>

          </div>
        </FadeIn>

      </section>

      {/* NOUVEAUTÉS */}
      {products.length > 0 && (
        <section className="flex flex-col gap-6 py-6">

          <FadeIn>
            <div className="flex flex-wrap items-end justify-between gap-4">

              <div>
                <span className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
                  Just arrived
                </span>

                <h2>Nos dernières nouveautés</h2>

                <p className="muted mt-2">
                  Découvrez les dernières pièces de notre collection.
                </p>
              </div>

              <Link
                href="/boutique"
                className="inline-flex items-center gap-2 text-sm font-semibold"
              >
                Toute la collection
                <ArrowRight size={18} />
              </Link>

            </div>
          </FadeIn>

          <div className="grid">
            {products.map((product, index) => (
              <FadeIn
                key={product.id}
                delay={index * 0.12}
                className="h-full"
              >
                <ProductCard product={product} />
              </FadeIn>
            ))}
          </div>

        </section>
      )}

      {/* GALERIE ET CALL TO ACTION */}
      <div
        className="mt-12 md:mt-20"
        style={{
          width: "100vw",
          maxWidth: "none",
          marginLeft: "calc(50% - 50vw)",
          marginRight: "calc(50% - 50vw)",
        }}
      >

        <section className="flex flex-col overflow-hidden bg-[#e3ece7] md:flex-row">

          <div className="flex flex-col items-start justify-center px-8 py-14 md:w-[44%] md:px-12 lg:px-[7vw] lg:py-20">

            <FadeIn>
              <div className="flex flex-col items-start gap-5">

                <span className="text-xs font-bold uppercase tracking-[0.25em] text-brand">
                  Real women. Real beauty.
                </span>

                <div className="h-px w-12 bg-[#b29560]" />

                <h2 className="m-0! text-3xl! leading-tight! lg:text-5xl!">
                  Elles nous font confiance.
                </h2>

                <p className="max-w-md leading-relaxed text-[#52615a]">
                  Des styles différents, des personnalités
                  uniques. Découvrez les inspirations de
                  notre communauté Mèches en Folie.
                </p>

                <Link href="/galerie" className="btn">
                  Découvrir la galerie
                  <ArrowRight size={18} />
                </Link>

              </div>
            </FadeIn>

          </div>

          <div
            role="img"
            aria-label="Inspiration coiffure Mèches en Folie"
            className="min-h-[320px] bg-cover bg-center md:w-[56%] md:min-h-[460px] lg:min-h-[520px]"
            style={{
              backgroundImage:
                "url('https://res.cloudinary.com/lacnn0m0/image/upload/f_auto/q_auto/Screenshot_20261217_040532_Instagram.jpg')",
              backgroundPosition: "center 40%",
            }}
          />

        </section>

        <section
          className="relative isolate overflow-hidden border-t border-[#c5a572]/40 px-6 py-14 text-center md:py-20"
          style={{
            background:
              "radial-gradient(ellipse at 50% 0%, #245b44 0%, #12402f 55%, #0a2b1e 100%)",
          }}
        >

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 -top-40 -z-10 h-96 w-96 rounded-full border border-[#c5a572]/15"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-48 -right-24 -z-10 h-[420px] w-[420px] rounded-full border border-[#c5a572]/15"
          />

          <FadeIn>
            <div className="mx-auto flex max-w-3xl flex-col items-center gap-5">

              <div className="flex items-center gap-4 text-[#c5a572]">

                <span className="h-px w-10 bg-[#c5a572]/60" />

                <Sparkles
                  size={28}
                  className="motion-safe:animate-pulse"
                  aria-hidden="true"
                />

                <span className="h-px w-10 bg-[#c5a572]/60" />

              </div>

              <h2 className="m-0! text-3xl! leading-tight! text-white! md:text-4xl!">
                Votre prochain look commence ici.
              </h2>

              <p
                className="max-w-lg text-white/80"
                style={{ color: "#e3ece7" }}
              >
                Trouvez la coiffure qui révèle votre
                personnalité et sublime votre beauté.
              </p>

              <Link href="/boutique" className="btn gold group">
                Explorer la boutique
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

            </div>
          </FadeIn>

        </section>
      </div>
    </>
  );
}