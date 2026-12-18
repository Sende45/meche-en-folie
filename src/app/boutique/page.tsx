
import type { Metadata } from "next";
import Link from "next/link";
import {
  Search,
  SlidersHorizontal,
  ShoppingBag,
  ArrowRight,
  X,
  Sparkles,
  ChevronRight,
} from "lucide-react";

import { ProductCard } from "@/components/ProductCard";
import { FadeIn } from "@/components/animations/FadeIn";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: "Boutique",
  description:
    "Découvrez notre collection de perruques, mèches et tissages à Abidjan.",
};

type ShopParams = {
  q?: string;
  categorie?: string;
  tri?: string;
};

export default async function Shop({
  searchParams,
}: {
  searchParams: Promise<ShopParams>;
}) {
  const params = await searchParams;

  const q = params.q?.trim() || "";
  const categorie = params.categorie || "";
  const tri = params.tri || "recent";

  const [products, categories] = await Promise.all([
    db.product.findMany({
      where: {
        active: true,
        ...(categorie && {
          category: categorie,
        }),
        ...(q && {
          name: {
            contains: q,
            mode: "insensitive",
          },
        }),
      },

      include: {
        variants: {
          where: { active: true },
        },
      },

      orderBy:
        tri === "az"
          ? { name: "asc" }
          : tri === "za"
            ? { name: "desc" }
            : tri === "ancien"
              ? { createdAt: "asc" }
              : { createdAt: "desc" },
    }),

    db.product.findMany({
      where: { active: true },
      distinct: ["category"],
      select: { category: true },
      orderBy: { category: "asc" },
    }),
  ]);

  function shopUrl(category?: string) {
    const query = new URLSearchParams();

    if (q) query.set("q", q);
    if (category) query.set("categorie", category);
    if (tri !== "recent") query.set("tri", tri);

    const search = query.toString();

    return search
      ? `/boutique?${search}`
      : "/boutique";
  }

  return (
    <>
      {/* FIL D'ARIANE */}
      <FadeIn>
        <div className="flex items-center gap-2 text-xs text-[#52615a]">
          <Link href="/">Accueil</Link>
          <ChevronRight size={14} />
          <span className="font-semibold text-brand">
            Boutique
          </span>
        </div>
      </FadeIn>

      {/* BANNIÈRE BOUTIQUE */}
      <FadeIn>
        <section className="shop-banner relative isolate flex min-h-[300px] flex-col justify-center overflow-hidden rounded-3xl bg-brand px-6 py-12 md:px-16">
          <div
            className="absolute inset-0 -z-10 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('/images/shop-banner.jpg')",
            }}
          />

          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0a2b1e]/95 via-[#12402f]/75 to-[#12402f]/20" />

          <div className="flex max-w-xl flex-col items-start gap-5">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-gold">
              <Sparkles size={16} />
              The beauty collection
            </span>

            <h1 className="!text-white">
              Trouvez votre style.
              <br />
              Révélez votre beauté.
            </h1>

            <p className="text-sm leading-relaxed text-white/80 md:text-base">
              Explorez notre collection de perruques,
              mèches et tissages. À chaque personnalité,
              son style.
            </p>
          </div>
        </section>
      </FadeIn>

      {/* RECHERCHE ET FILTRES */}
      <FadeIn delay={0.1}>
        <section className="rounded-3xl border border-[#d5dfd9] bg-white p-5 md:p-8">
          <div className="mb-6 flex items-center gap-3">
            <SlidersHorizontal
              size={20}
              className="text-brand"
            />

            <h2 className="!m-0 !text-xl">
              Explorer la collection
            </h2>
          </div>

          <form
            action="/boutique"
            method="GET"
            className="flex flex-col gap-4 md:flex-row md:items-end"
          >
            {categorie && (
              <input
                type="hidden"
                name="categorie"
                value={categorie}
              />
            )}

            <div className="flex-1">
              <label htmlFor="search">
                Rechercher un produit
              </label>

              <div className="relative mt-2">
                <Search
                  size={20}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#52615a]"
                />

                <input
                  id="search"
                  type="search"
                  name="q"
                  defaultValue={q}
                  placeholder="Perruque, Body Wave, tissage..."
                  className="!rounded-full !pl-12"
                />
              </div>
            </div>

            <div className="w-full md:w-[220px]">
              <label htmlFor="sort">Trier par</label>

              <select
                id="sort"
                name="tri"
                defaultValue={tri}
                className="mt-2 !rounded-full"
              >
                <option value="recent">
                  Nouveautés
                </option>

                <option value="ancien">
                  Les plus anciens
                </option>

                <option value="az">
                  Nom : A à Z
                </option>

                <option value="za">
                  Nom : Z à A
                </option>
              </select>
            </div>

            <button type="submit" className="btn">
              <Search size={18} />
              Rechercher
            </button>
          </form>

          {/* CATÉGORIES */}
          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              href={shopUrl()}
              aria-current={!categorie ? "page" : undefined}
              className={`btn ${
                categorie ? "light" : ""
              } !min-h-[40px] !text-xs`}
            >
              Toute la collection
            </Link>

            {categories.map(({ category }) => (
              <Link
                key={category}
                href={shopUrl(category)}
                aria-current={
                  categorie === category
                    ? "page"
                    : undefined
                }
                className={`btn ${
                  categorie === category
                    ? ""
                    : "light"
                } !min-h-[40px] !text-xs`}
              >
                {category}
              </Link>
            ))}
          </div>
        </section>
      </FadeIn>

      {/* RÉSULTATS */}
      <section className="flex flex-col gap-6 py-4">
        <FadeIn>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
                Shop the collection
              </span>

              <h2>
                {categorie || "Tous nos produits"}
              </h2>

              <p className="muted mt-2">
                {products.length} produit
                {products.length !== 1 ? "s" : ""}
                {" disponible"}
                {products.length !== 1 ? "s" : ""}
              </p>
            </div>

            {(q || categorie || tri !== "recent") && (
              <Link
                href="/boutique"
                className="inline-flex items-center gap-2 text-xs font-semibold"
              >
                <X size={16} />
                Réinitialiser les filtres
              </Link>
            )}
          </div>
        </FadeIn>

        {q && (
          <FadeIn>
            <div className="rounded-xl bg-[#e3ece7] px-4 py-3 text-sm text-brand">
              Résultats pour : <strong>{q}</strong>
            </div>
          </FadeIn>
        )}

        {/* GRILLE PRODUITS */}
        {products.length > 0 ? (
          <div className="grid">
            {products.map((product, index) => (
              <FadeIn
                key={product.id}
                delay={Math.min(index * 0.08, 0.4)}
                className="h-full"
              >
                <ProductCard product={product} />
              </FadeIn>
            ))}
          </div>
        ) : (
          <FadeIn>
            <div className="flex min-h-[320px] flex-col items-center justify-center gap-5 rounded-3xl border border-dashed border-[#d5dfd9] bg-white p-10 text-center">
              <div className="rounded-full bg-[#e3ece7] p-6">
                <ShoppingBag
                  size={40}
                  className="text-brand"
                />
              </div>

              <h2>Aucun produit trouvé</h2>

              <p className="muted max-w-md">
                Essayez une autre recherche ou explorez
                les autres catégories de notre collection.
              </p>

              <Link href="/boutique" className="btn">
                Voir toute la collection
                <ArrowRight size={18} />
              </Link>
            </div>
          </FadeIn>
        )}
      </section>

      {/* INSPIRATIONS */}
      <FadeIn>
        <section className="flex flex-col items-center gap-5 rounded-3xl bg-[#e3ece7] px-6 py-12 text-center">
          <Sparkles size={28} className="text-brand" />

          <h2>Besoin d'inspiration ?</h2>

          <p className="muted max-w-lg">
            Découvrez les looks de notre communauté
            et trouvez votre prochaine coiffure.
          </p>

          <Link href="/galerie" className="btn">
            Découvrir la galerie
            <ArrowRight size={18} />
          </Link>
        </section>
      </FadeIn>
    </>
  );
}
