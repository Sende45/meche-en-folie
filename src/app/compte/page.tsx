
import type { Metadata } from "next";
import Link from "next/link";

import {
  UserRound,
  Phone,
  MapPin,
  ShoppingBag,
  Package,
  PackageCheck,
  Truck,
  CreditCard,
  Clock3,
  ArrowRight,
  LogOut,
  LayoutDashboard,
  Sparkles,
  ChevronRight,
  Star,
  Mail,
} from "lucide-react";

import { logout } from "@/app/actions/auth";
import { retryPayment } from "@/app/actions/shop";

import { SubmitButton } from "@/components/SubmitButton";
import { ReviewForm } from "@/components/ReviewForm";
import { FadeIn } from "@/components/animations/FadeIn";

import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

import {
  STATUS_LABEL,
  dateFr,
  fcfa,
  orderRef,
} from "@/lib/format";

export const metadata: Metadata = {
  title: "Mon espace personnel",
  description: "Retrouvez vos commandes Mèches en Folie.",
  robots: {
    index: false,
    follow: false,
  },
  referrer: "no-referrer",
};

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  PAID: "bg-blue-100 text-blue-800",
  PREPARING: "bg-violet-100 text-violet-800",
  SHIPPING: "bg-sky-100 text-sky-800",
  DELIVERED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-red-100 text-red-800",
};

export default async function Account() {
  const user = await requireUser();

  const orders = await db.order.findMany({
    where: {
      userId: user.id,
    },
    include: {
      items: true,
      review: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const initials = (user.name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => name.charAt(0).toUpperCase())
    .join("") || "ME";

  const firstName =
    user.name?.trim().split(/\s+/)[0] || "";

  const activeOrders = orders.filter((order) =>
    ["PAID", "PREPARING", "SHIPPING"].includes(
      order.status
    )
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === "DELIVERED"
  ).length;

  const pendingOrders = orders.filter(
    (order) => order.status === "PENDING"
  ).length;

  const stats = [
    {
      label: "Mes commandes",
      value: orders.length,
      icon: ShoppingBag,
    },
    {
      label: "En cours",
      value: activeOrders,
      icon: Truck,
    },
    {
      label: "Livrées",
      value: deliveredOrders,
      icon: PackageCheck,
    },
    {
      label: "À payer",
      value: pendingOrders,
      icon: CreditCard,
    },
  ];

  return (
    <>
      {/* FIL D'ARIANE */}
      <FadeIn>
        <nav
          aria-label="Fil d'Ariane"
          className="flex items-center gap-2 text-xs text-[#52615a]"
        >
          <Link href="/">Accueil</Link>

          <ChevronRight size={14} />

          <span className="font-semibold text-brand">
            Mon compte
          </span>
        </nav>
      </FadeIn>

      {/* BANNIÈRE PERSONNELLE */}
      <FadeIn delay={0.05}>
        <section className="relative isolate overflow-hidden rounded-3xl bg-brand p-6 text-white md:p-10">

          <div
            aria-hidden="true"
            className="absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full bg-white/10"
          />

          <div
            aria-hidden="true"
            className="absolute -bottom-28 right-32 -z-10 h-64 w-64 rounded-full bg-white/5"
          />

          <div className="flex flex-wrap items-center justify-between gap-6">

            <div className="flex flex-wrap items-center gap-6">

              {/* AVATAR */}
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-gold bg-white/10 text-2xl font-bold text-white md:h-24 md:w-24">
                {initials}
              </div>

              <div className="flex flex-col gap-3">

                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold">
                  <Sparkles size={16} />
                  Mon univers beauté
                </span>

                <h1 className="!text-3xl !text-white md:!text-4xl">
                  Bonjour{firstName ? `, ${firstName}` : ""} !
                </h1>

                <p className="text-sm text-white/80">
                  Bienvenue dans votre espace personnel.
                </p>

              </div>

            </div>

            <Link
              href="/boutique"
              className="btn gold"
            >
              Découvrir la boutique
              <ArrowRight size={18} />
            </Link>

          </div>
        </section>
      </FadeIn>

      {/* STATISTIQUES */}
      <div className="grid gap-4 grid-cols-2! lg:grid-cols-4!">

        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <FadeIn
              key={stat.label}
              delay={0.1 + index * 0.05}
              className="h-full"
            >
              <div className="flex h-full flex-col gap-4 rounded-2xl border border-[#d5dfd9] bg-white p-5 shadow-sm transition-shadow hover:shadow-md">

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e3ece7]">
                  <Icon
                    size={24}
                    className="text-brand"
                  />
                </div>

                <strong className="text-3xl text-brand">
                  {stat.value}
                </strong>

                <span className="text-xs font-medium text-[#52615a]">
                  {stat.label}
                </span>

              </div>
            </FadeIn>
          );
        })}

      </div>

      {/* TABLEAU DE BORD */}
      <div className="grid items-start gap-8 grid-cols-1! lg:grid-cols-[300px_minmax(0,1fr)]!">

        {/* COLONNE PROFIL */}
        <aside className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-28">

          <FadeIn delay={0.15}>
            <section className="flex flex-col gap-6 rounded-3xl border border-[#d5dfd9] bg-white p-6 shadow-sm">

              <div className="flex items-center gap-3">

                <UserRound
                  size={24}
                  className="text-brand"
                />

                <h2 className="m-0! text-xl!">
                  Mon profil
                </h2>

              </div>

              <div className="h-px bg-[#d5dfd9]" />

              <div className="flex flex-col gap-5">

                {/* NOM */}
                <div className="flex items-start gap-3">

                  <UserRound
                    size={19}
                    className="shrink-0 text-brand"
                  />

                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="muted">
                      Nom complet
                    </span>

                    <strong className="break-words text-sm">
                      {user.name}
                    </strong>
                  </div>

                </div>

                {/* TELEPHONE */}
                <div className="flex items-start gap-3">

                  <Phone
                    size={19}
                    className="shrink-0 text-brand"
                  />

                  <div className="flex flex-col gap-1">
                    <span className="muted">
                      Téléphone
                    </span>

                    <strong className="text-sm">
                      {user.phone}
                    </strong>
                  </div>

                </div>

                {/* EMAIL */}
                {user.email && (
                  <div className="flex items-start gap-3">

                    <Mail
                      size={19}
                      className="shrink-0 text-brand"
                    />

                    <div className="flex min-w-0 flex-col gap-1">

                      <span className="muted">
                        Adresse e-mail
                      </span>

                      <strong className="break-all text-sm">
                        {user.email}
                      </strong>

                    </div>

                  </div>
                )}

                {/* COMMUNE */}
                <div className="flex items-start gap-3">

                  <MapPin
                    size={19}
                    className="shrink-0 text-brand"
                  />

                  <div className="flex flex-col gap-1">

                    <span className="muted">
                      Commune
                    </span>

                    <strong className="text-sm">
                      {user.commune || "Non renseignée"}
                    </strong>

                  </div>

                </div>

                {/* ADRESSE */}
                {user.landmark && (
                  <div className="flex items-start gap-3">

                    <Truck
                      size={19}
                      className="shrink-0 text-brand"
                    />

                    <div className="flex min-w-0 flex-col gap-1">

                      <span className="muted">
                        Adresse de livraison
                      </span>

                      <strong className="break-words text-sm leading-relaxed">
                        {user.landmark}
                      </strong>

                    </div>

                  </div>
                )}

              </div>

            </section>
          </FadeIn>

          {/* ACCÈS ADMINISTRATION */}
          {user.role === "ADMIN" && (
            <FadeIn delay={0.2}>
              <section className="flex flex-col gap-4 rounded-2xl bg-brand p-6 text-white">

                <LayoutDashboard
                  size={30}
                  className="text-gold"
                />

                <h2 className="m-0! text-xl! text-white!">
                  Espace gérante
                </h2>

                <p className="text-xs leading-relaxed text-white/80">
                  Accédez à votre interface
                  de gestion de la boutique.
                </p>

                <Link
                  href="/admin"
                  className="btn gold full"
                >
                  Administration
                  <ArrowRight size={18} />
                </Link>

              </section>
            </FadeIn>
          )}

          {/* DÉCONNEXION */}
          <FadeIn delay={0.25}>
            <div className="flex flex-col gap-3 rounded-2xl border border-[#d5dfd9] bg-white p-5">

              <div className="flex items-center gap-2 text-sm font-semibold text-brand">

                <LogOut size={18} />

                Ma session

              </div>

              <form action={logout}>
                <SubmitButton light>
                  Se déconnecter
                </SubmitButton>
              </form>

            </div>
          </FadeIn>

        </aside>

        {/* COLONNE COMMANDES */}
        <section className="flex min-w-0 flex-col gap-6">

          <FadeIn>
            <div className="flex flex-wrap items-center justify-between gap-3">

              <div>
                <h2>Mes commandes</h2>

                <p className="muted">
                  Retrouvez tout votre historique d&apos;achats.
                </p>
              </div>

              <span className="rounded-full bg-[#e3ece7] px-4 py-2 text-xs font-bold text-brand">
                {orders.length} commande
                {orders.length !== 1 ? "s" : ""}
              </span>

            </div>
          </FadeIn>

          {/* AUCUNE COMMANDE */}
          {orders.length === 0 && (
            <FadeIn>
              <div className="flex flex-col items-center gap-5 rounded-3xl border border-dashed border-[#d5dfd9] bg-white p-10 text-center">

                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#e3ece7]">

                  <ShoppingBag
                    size={42}
                    strokeWidth={1.3}
                    className="text-brand"
                  />

                </div>

                <h2>Votre histoire commence ici.</h2>

                <p className="muted max-w-md">
                  Vous n&apos;avez pas encore passé de
                  commande. Découvrez notre collection
                  et trouvez votre prochain look.
                </p>

                <Link
                  href="/boutique"
                  className="btn"
                >
                  Explorer la boutique
                  <ArrowRight size={18} />
                </Link>

              </div>
            </FadeIn>
          )}

          {/* HISTORIQUE */}
          {orders.map((order, index) => {
            const quantity = order.items.reduce(
              (sum, item) => sum + item.quantity,
              0
            );

            return (
              <FadeIn
                key={order.id}
                delay={Math.min(index * 0.08, 0.4)}
              >
                <article className="overflow-hidden rounded-3xl border border-[#d5dfd9] bg-white shadow-sm">

                  {/* EN-TÊTE COMMANDE */}
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#d5dfd9] bg-[#f6f8f6] p-5 md:p-6">

                    <div className="flex flex-col gap-2">

                      <div className="flex items-center gap-2">

                        <Package
                          size={20}
                          className="text-brand"
                        />

                        <strong className="text-lg text-brand">
                          {orderRef(order.number)}
                        </strong>

                      </div>

                      <span className="text-xs text-[#52615a]">
                        {dateFr(order.createdAt)}
                        {" · "}
                        {quantity} article
                        {quantity !== 1 ? "s" : ""}
                      </span>

                    </div>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        STATUS_STYLES[order.status] ??
                        "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {STATUS_LABEL[order.status] ??
                        order.status}
                    </span>

                  </div>

                  {/* ARTICLES */}
                  <div className="flex flex-col gap-5 p-5 md:p-6">

                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center gap-3"
                      >

                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e3ece7]">

                          <ShoppingBag
                            size={22}
                            className="text-brand"
                          />

                        </div>

                        <div className="flex min-w-0 flex-1 flex-col gap-1">

                          <strong className="text-sm">
                            {item.name}
                          </strong>

                          <span className="muted">
                            {item.label}
                          </span>

                          <span className="text-xs text-[#52615a]">
                            Quantité : {item.quantity}
                          </span>

                        </div>

                        <strong className="text-sm text-brand">
                          {fcfa(
                            Number(item.price) *
                              item.quantity
                          )}
                        </strong>

                      </div>
                    ))}

                    <div className="h-px bg-[#d5dfd9]" />

                    {/* TOTAL */}
                    <div className="flex flex-wrap items-center justify-between gap-3">

                      <span className="muted">
                        Total de la commande
                      </span>

                      <strong className="text-2xl text-brand">
                        {fcfa(order.total)}
                      </strong>

                    </div>

                    {/* SUIVI */}
                    <Link
                      href={`/suivi/${order.trackingToken}`}
                      className="btn light full"
                    >
                      <Truck size={18} />
                      Suivre ma commande
                      <ArrowRight size={17} />
                    </Link>

                    {/* PAIEMENT EN ATTENTE */}
                    {order.status === "PENDING" && (
                      <div className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-4">

                        <div className="flex items-start gap-3">

                          <Clock3
                            size={22}
                            className="shrink-0 text-amber-700"
                          />

                          <div className="flex flex-col gap-1">

                            <strong className="text-sm text-amber-900">
                              Paiement en attente
                            </strong>

                            <p className="text-xs leading-relaxed text-amber-800">
                              Si votre paiement n&apos;a pas
                              abouti, vous pouvez reprendre
                              la transaction.
                            </p>

                          </div>

                        </div>

                        <form action={retryPayment}>

                          <input
                            type="hidden"
                            name="orderId"
                            value={order.id}
                          />

                          <SubmitButton>
                            Payer maintenant
                          </SubmitButton>

                        </form>

                      </div>
                    )}

                    {/* DEMANDE D'AVIS */}
                    {order.status === "DELIVERED" &&
                      !order.review && (
                        <ReviewForm orderId={order.id} />
                      )}

                    {/* AVIS DÉJÀ ENVOYÉ */}
                    {order.review && (
                      <div className="flex items-start gap-3 rounded-2xl bg-[#f6f8f6] p-4">

                        <Star
                          size={22}
                          className="shrink-0 fill-gold text-gold"
                        />

                        <div className="flex flex-col gap-1">

                          <strong className="text-sm text-brand">
                            Merci pour votre avis !
                          </strong>

                          <p className="muted">
                            Votre retour a bien été enregistré.
                          </p>

                        </div>

                      </div>
                    )}

                  </div>
                </article>
              </FadeIn>
            );
          })}

        </section>

      </div>
    </>
  );
}
