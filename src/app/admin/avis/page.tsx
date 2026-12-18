import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";

import {
  Star,
  MessageSquare,
  Clock,
  Images,
  ImagePlus,
  Eye,
  EyeOff,
  UserRound,
  CalendarDays,
  ArrowUpRight,
  ShieldCheck,
  MessageSquareOff,
} from "lucide-react";

import {
  addPhoto,
  moderateReview,
} from "@/app/actions/admin";

import { SubmitButton } from "@/components/SubmitButton";
import { FadeIn } from "@/components/animations/FadeIn";
import GalleryUpload from "@/components/admin/GalleryUpload";
import { DeletePhotoButton } from "@/components/admin/DeletePhotoButton";

import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateFr } from "@/lib/format";

export const metadata: Metadata = {
  title: "Avis et galerie",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

type AdminReviewsProps = {
  searchParams: Promise<{
    filtre?: string;
  }>;
};

export default async function AdminReviews({
  searchParams,
}: AdminReviewsProps) {
  await requireAdmin();

  const { filtre } = await searchParams;

  const filter =
    filtre === "published" ||
    filtre === "pending"
      ? filtre
      : "all";

  const [
    reviews,
    photos,
    totalReviews,
    pendingReviews,
    publishedReviews,
    average,
  ] = await Promise.all([
    db.review.findMany({
      where:
        filter === "published"
          ? { published: true }
          : filter === "pending"
            ? { published: false }
            : {},
      include: {
        user: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 100,
    }),

    db.galleryPhoto.findMany({
      orderBy: {
        createdAt: "desc",
      },
    }),

    db.review.count(),

    db.review.count({
      where: {
        published: false,
      },
    }),

    db.review.count({
      where: {
        published: true,
      },
    }),

    db.review.aggregate({
      where: {
        published: true,
      },
      _avg: {
        rating: true,
      },
    }),
  ]);

  const averageRating =
    average._avg.rating === null
      ? "—"
      : `${average._avg.rating.toFixed(1)} / 5`;

  const stats = [
    {
      label: "Note moyenne publiée",
      value: averageRating,
      icon: Star,
      style: "bg-amber-100 text-amber-700",
    },
    {
      label: "Avis reçus",
      value: totalReviews,
      icon: MessageSquare,
      style: "bg-[#e3ece7] text-brand",
    },
    {
      label: "Avis non publiés",
      value: pendingReviews,
      icon: Clock,
      style: "bg-violet-100 text-violet-700",
    },
    {
      label: "Photos en galerie",
      value: photos.length,
      icon: Images,
      style: "bg-sky-100 text-sky-700",
    },
  ];

  const filters = [
    {
      value: "all",
      label: "Tous les avis",
      count: totalReviews,
    },
    {
      value: "pending",
      label: "Non publiés",
      count: pendingReviews,
    },
    {
      value: "published",
      label: "Publiés",
      count: publishedReviews,
    },
  ];

  return (
    <div className="flex flex-col gap-8">

      {/* BANNIÈRE */}
      <FadeIn>
        <section className="relative isolate overflow-hidden rounded-3xl bg-brand p-6 text-white md:p-10">

          <div
            aria-hidden="true"
            className="absolute -right-20 -top-24 -z-10 h-80 w-80 rounded-full bg-white/10"
          />

          <div className="flex flex-wrap items-center justify-between gap-6">

            <div className="flex flex-col gap-4">

              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-gold">
                <Star size={18} />
                Community & Reputation
              </span>

              <h1 className="m-0! text-3xl! text-white! md:text-4xl!">
                Avis et galerie
              </h1>

              <p className="text-sm text-white/80">
                Valorisez votre communauté et gérez
                votre image de marque.
              </p>

            </div>

            <Link
              href="/galerie"
              target="_blank"
              rel="noopener noreferrer"
              className="btn gold"
            >
              <Images size={19} />
              Voir la galerie
              <ArrowUpRight size={17} />
            </Link>

          </div>

        </section>
      </FadeIn>

      {/* INDICATEURS */}
      <section className="grid gap-4 grid-cols-2! xl:grid-cols-4!">

        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <FadeIn
              key={stat.label}
              delay={index * 0.05}
              className="h-full"
            >
              <div className="flex h-full flex-col gap-4 rounded-2xl border border-[#d5dfd9] bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.style}`}
                >
                  <Icon size={24} />
                </div>

                <strong className="text-3xl font-bold text-brand">
                  {stat.value}
                </strong>

                <span className="text-xs font-medium text-[#52615a]">
                  {stat.label}
                </span>

              </div>
            </FadeIn>
          );
        })}

      </section>

      {/* NAVIGATION RAPIDE */}
      <div className="flex flex-wrap gap-3">

        <a href="#avis" className="btn">
          <MessageSquare size={18} />
          Gérer les avis
        </a>

        <a href="#galerie" className="btn light">
          <Images size={18} />
          Gérer la galerie
        </a>

      </div>

      {/* MODÉRATION DES AVIS */}
      <FadeIn delay={0.1}>
        <section
          id="avis"
          className="scroll-mt-28 overflow-hidden rounded-3xl border border-[#d5dfd9] bg-white shadow-sm"
        >

          <div className="flex items-center gap-4 border-b border-[#d5dfd9] p-6">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e3ece7]">
              <MessageSquare
                size={24}
                className="text-brand"
              />
            </div>

            <div className="flex flex-col gap-1">

              <h2 className="m-0! text-xl!">
                Modération des avis
              </h2>

              <p className="muted">
                Gérez les témoignages de vos clientes.
              </p>

            </div>

          </div>

          {/* FILTRES */}
          <nav
            aria-label="Filtrer les avis"
            className="flex flex-wrap gap-2 border-b border-[#d5dfd9] p-5"
          >

            {filters.map((item) => (
              <Link
                key={item.value}
                href={
                  item.value === "all"
                    ? "/admin/avis#avis"
                    : `/admin/avis?filtre=${item.value}#avis`
                }
                aria-current={
                  filter === item.value
                    ? "page"
                    : undefined
                }
                className={
                  filter === item.value
                    ? "btn"
                    : "btn light"
                }
              >
                {item.label} ({item.count})
              </Link>
            ))}

          </nav>

          <div className="flex flex-col gap-5 p-5 md:p-7">

            <p className="muted">
              {reviews.length} avis affiché(s),
              dans la limite des 100 plus récents.
            </p>

            {/* AUCUN AVIS */}
            {reviews.length === 0 && (
              <div className="flex flex-col items-center gap-4 py-12 text-center">

                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#e3ece7]">

                  <MessageSquareOff
                    size={36}
                    className="text-brand"
                  />

                </div>

                <h3>Aucun avis à afficher</h3>

                <p className="muted">
                  Les avis correspondant à ce filtre
                  apparaîtront ici.
                </p>

              </div>
            )}

            {/* LISTE DES AVIS */}
            {reviews.map((review, index) => (
              <FadeIn
                key={review.id}
                delay={Math.min(index * 0.04, 0.25)}
              >
                <article className="flex flex-col gap-5 rounded-2xl border border-[#d5dfd9] p-5 transition-colors hover:bg-[#f6f8f6]">

                  <div className="flex flex-wrap items-start gap-4">

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e3ece7]">

                      <UserRound
                        size={24}
                        className="text-brand"
                      />

                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-2">

                      <strong className="text-brand">
                        {review.user.name}
                      </strong>

                      {/* ÉTOILES */}
                      <div
                        className="flex items-center gap-1"
                        aria-label={`Note de ${review.rating} sur 5`}
                      >

                        {[1, 2, 3, 4, 5].map(
                          (value) => (
                            <Star
                              key={value}
                              size={18}
                              aria-hidden="true"
                              className={
                                value <= review.rating
                                  ? "fill-[#c5a572] text-[#c5a572]"
                                  : "text-[#d5dfd9]"
                              }
                            />
                          )
                        )}

                        <span className="ml-2 text-xs font-semibold text-brand">
                          {review.rating}/5
                        </span>

                      </div>

                      <span className="inline-flex items-center gap-2 text-xs text-[#52615a]">

                        <CalendarDays size={14} />

                        {dateFr(review.createdAt)}

                      </span>

                    </div>

                    <span
                      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                        review.published
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {review.published ? (
                        <Eye size={15} />
                      ) : (
                        <EyeOff size={15} />
                      )}

                      {review.published
                        ? "Publié"
                        : "Non publié"}
                    </span>

                  </div>

                  {/* COMMENTAIRE */}
                  <blockquote className="whitespace-pre-wrap break-words rounded-xl bg-[#f6f8f6] p-5 text-sm leading-relaxed text-[#52615a]">

                    « {review.comment} »

                  </blockquote>

                  {/* ACTION */}
                  <form
                    action={moderateReview}
                    className="flex justify-end"
                  >

                    <input
                      type="hidden"
                      name="id"
                      value={review.id}
                    />

                    <input
                      type="hidden"
                      name="published"
                      value={String(!review.published)}
                    />

                    <SubmitButton
                      light={review.published}
                    >
                      {review.published
                        ? "Masquer cet avis"
                        : "Publier cet avis"}
                    </SubmitButton>

                  </form>

                </article>
              </FadeIn>
            ))}

          </div>

        </section>
      </FadeIn>

      {/* GALERIE */}
      <FadeIn delay={0.15}>
        <section
          id="galerie"
          className="scroll-mt-28 overflow-hidden rounded-3xl border border-[#d5dfd9] bg-white shadow-sm"
        >

          <div className="flex items-center gap-4 border-b border-[#d5dfd9] p-6">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e3ece7]">

              <Images
                size={25}
                className="text-brand"
              />

            </div>

            <div className="flex flex-col gap-1">

              <h2 className="m-0! text-xl!">
                Gestion de la galerie
              </h2>

              <p className="muted">
                Clientes, partenaires et personnalités.
              </p>

            </div>

          </div>

          <div className="flex flex-col gap-8 p-5 md:p-7">

            {/* CONSENTEMENT */}
            <div className="flex items-start gap-3 rounded-2xl border border-[#d5dfd9] bg-[#f6f8f6] p-5">

              <ShieldCheck
                size={25}
                className="shrink-0 text-brand"
              />

              <div className="flex flex-col gap-2">

                <strong className="text-sm text-brand">
                  Respect du droit à l&apos;image
                </strong>

                <p className="text-xs leading-relaxed text-[#52615a]">
                  Publiez uniquement les photos pour
                  lesquelles vous disposez de
                  l&apos;autorisation de la personne
                  représentée.
                </p>

              </div>

            </div>

            {/* AJOUT DE PHOTO */}
            <div className="flex flex-col gap-5 rounded-2xl border border-[#d5dfd9] p-5">

              <div className="flex items-center gap-3">

                <ImagePlus
                  size={25}
                  className="text-brand"
                />

                <h3 className="m-0! text-lg!">
                  Ajouter une photo
                </h3>

              </div>

              <form
                action={addPhoto}
                className="form"
              >

                <GalleryUpload />

                <label>

                  Légende de la photo

                  <input
                    name="caption"
                    placeholder="Une cliente satisfaite..."
                    maxLength={100}
                  />

                </label>

                <label>

                  Rubrique

                  <select
                    name="kind"
                    defaultValue="CLIENTE"
                  >

                    <option value="CLIENTE">
                      Nos clientes
                    </option>

                    <option value="PARTENAIRE">
                      Partenaires et personnalités
                    </option>

                  </select>

                </label>

                <label className="flex flex-row! items-start gap-3">

                  <input
                    type="checkbox"
                    name="consent"
                    value="true"
                    required
                    className="mt-1 w-auto!"
                  />

                  <span className="text-xs leading-relaxed text-[#52615a]">
                    Je confirme disposer de
                    l&apos;autorisation nécessaire pour
                    publier cette photo.
                  </span>

                </label>

                <SubmitButton>
                  Publier la photo
                </SubmitButton>

              </form>

            </div>

            {/* PHOTOS EXISTANTES */}
            <div className="flex flex-wrap items-center justify-between gap-3">

              <h3>Photos publiées</h3>

              <span className="muted">
                {photos.length} photo(s)
              </span>

            </div>

            {photos.length === 0 ? (
              <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-[#d5dfd9] py-12 text-center">

                <Images
                  size={42}
                  className="text-[#84958b]"
                />

                <p className="muted">
                  Aucune photo dans la galerie.
                </p>

              </div>
            ) : (
              <div className="grid gap-4 grid-cols-2! lg:grid-cols-3! xl:grid-cols-4!">

                {photos.map((photo, index) => (
                  <FadeIn
                    key={photo.id}
                    delay={Math.min(
                      index * 0.04,
                      0.25
                    )}
                  >
                    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#d5dfd9] bg-white shadow-sm">

                      {/* IMAGE */}
                      <div className="relative aspect-[3/4] overflow-hidden bg-[#e3ece7]">

                        <Image
                          src={photo.url}
                          alt={
                            photo.caption ||
                            "Photo de la galerie"
                          }
                          fill
                          sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />

                        <span className="absolute left-2 top-2 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-semibold text-brand">

                          {photo.kind === "CLIENTE"
                            ? "Cliente"
                            : "Partenaire"}

                        </span>

                      </div>

                      {/* INFORMATIONS */}
                      <div className="flex flex-1 flex-col gap-3 p-4">

                        <p className="break-words text-sm font-medium text-brand">

                          {photo.caption ||
                            "Sans légende"}

                        </p>

                        <span className="text-xs text-[#52615a]">

                          {dateFr(photo.createdAt)}

                        </span>

                        <div className="mt-auto">

                          <DeletePhotoButton
                            id={photo.id}
                          />

                        </div>

                      </div>

                    </article>
                  </FadeIn>
                ))}

              </div>
            )}

          </div>

        </section>
      </FadeIn>

    </div>
  );
}