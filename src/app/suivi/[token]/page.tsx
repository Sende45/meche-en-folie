import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  ShoppingBag,
  CreditCard,
  Package,
  Truck,
  CheckCircle2,
  Check,
  Clock3,
  Phone,
  MapPin,
  ReceiptText,
  XCircle,
  ArrowRight,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import { db } from "@/lib/db";
import {
  STATUS_LABEL,
  dateFr,
  fcfa,
  orderRef,
} from "@/lib/format";

import { verifyPayment } from "@/lib/payment";
import { FadeIn } from "@/components/animations/FadeIn";
import { TrackingActions } from "@/components/TrackingActions";

export const metadata: Metadata = {
  title: "Suivi de commande",
  robots: {
    index: false,
    follow: false,
  },
  referrer: "no-referrer",
};

export const dynamic = "force-dynamic";

const STEPS = [
  {
    status: "PENDING",
    title: "Commande reçue",
    description: "Votre commande a été enregistrée.",
    icon: ShoppingBag,
  },
  {
    status: "PAID",
    title: "Paiement confirmé",
    description: "Votre paiement a été validé.",
    icon: CreditCard,
  },
  {
    status: "PREPARING",
    title: "En préparation",
    description: "Nous préparons votre sélection.",
    icon: Package,
  },
  {
    status: "SHIPPING",
    title: "En cours de livraison",
    description: "Votre colis est en route.",
    icon: Truck,
  },
  {
    status: "DELIVERED",
    title: "Commande livrée",
    description: "Votre commande est arrivée.",
    icon: CheckCircle2,
  },
] as const;

type TrackingProps = {
  params: Promise<{
    token: string;
  }>;
};

export default async function Tracking({
  params,
}: TrackingProps) {
  const { token } = await params;

  if (!token) {
    notFound();
  }

  const find = () =>
    db.order.findUnique({
      where: {
        trackingToken: token,
      },
      include: {
        items: true,
        events: {
          orderBy: {
            createdAt: "desc",
          },
        },
        payments: {
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
        },
      },
    });

  let order = await find();

  if (!order) {
    notFound();
  }

  // Vérification au retour du paiement.
  if (
    order.status === "PENDING" &&
    order.payments[0]
  ) {
    try {
      await verifyPayment(
        order.payments[0].transactionId
      );
    } catch (error) {
      console.error(
        "Erreur de vérification du paiement",
        error
      );
    }

    const refreshedOrder = await find();

    if (!refreshedOrder) {
      notFound();
    }

    order = refreshedOrder;
  }

  const { events, status } = order;

  const isCancelled = status === "CANCELLED";
  const isDelivered = status === "DELIVERED";
  const isShipping = status === "SHIPPING";

  const currentStep = STEPS.findIndex(
    (step) => step.status === status
  );

  const progress = isCancelled
    ? 0
    : Math.max(
        0,
        (currentStep / (STEPS.length - 1)) * 100
      );

  const totalQuantity = order.items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <>
      <style>{`@keyframes mefTrackingProgress { from { transform: scaleX(0); } to { transform: scaleX(1); } }`}</style>
      {/* TITRE */}
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-5">

          <div className="flex flex-col gap-3">

            <span className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
              Follow your beauty
            </span>

            <h1>Suivi de commande</h1>

            <p className="muted">
              Suivez votre sélection jusqu'à sa livraison.
            </p>

          </div>

          <TrackingActions />

        </div>
      </FadeIn>

      {/* BANNIÈRE DE STATUT */}
      <FadeIn delay={0.1}>
        <section className="relative isolate overflow-hidden rounded-3xl bg-brand p-6 text-white md:p-10">

          <div
            aria-hidden="true"
            className="absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full bg-white/10"
          />

          <div
            aria-hidden="true"
            className="absolute -bottom-24 right-32 -z-10 h-64 w-64 rounded-full bg-white/5"
          />

          <div className="flex flex-wrap items-center justify-between gap-6">

            <div className="flex flex-col gap-4">

              <span className="text-xs font-semibold uppercase tracking-widest text-gold">
                Votre commande
              </span>

              <h2 className="!text-3xl !text-white md:!text-4xl">
                {orderRef(order.number)}
              </h2>

              <span
                className={`w-fit rounded-full px-4 py-2 text-xs font-bold ${
                  isCancelled
                    ? "bg-red-100 text-red-800"
                    : isDelivered
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-white/15 text-white"
                }`}
              >
                {STATUS_LABEL[status] ?? status}
              </span>

              <p className="max-w-lg text-sm text-white/80">

                {isCancelled
                  ? "Cette commande a été annulée."
                  : isDelivered
                    ? "Votre sélection est arrivée. Merci pour votre confiance !"
                    : isShipping
                      ? "Votre colis est en route vers votre adresse."
                      : status === "PENDING"
                        ? "Nous sommes en attente de la confirmation de votre paiement."
                        : "Votre commande suit son parcours. Retrouvez les prochaines étapes ci-dessous."}

              </p>

            </div>

            <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-white/20 bg-white/10 md:h-32 md:w-32">
              <span className={isCancelled || isDelivered ? "inline-flex" : "inline-flex motion-safe:animate-bounce"}>

              {isCancelled ? (
                <XCircle size={56} strokeWidth={1.3} />
              ) : isDelivered ? (
                <CheckCircle2 size={56} strokeWidth={1.3} />
              ) : isShipping ? (
                <Truck size={56} strokeWidth={1.3} />
              ) : status === "PENDING" ? (
                <Clock3 size={56} strokeWidth={1.3} />
              ) : (
                <Package size={56} strokeWidth={1.3} />
              )}
              </span>

            </div>

          </div>

        </section>
      </FadeIn>

      {/* CONTENU PRINCIPAL */}
      <div className="grid items-start gap-8 grid-cols-1! lg:grid-cols-[1.3fr_1fr]!">

        {/* COLONNE SUIVI */}
        <section className="flex min-w-0 flex-col gap-6">

          {/* COMMANDE ANNULÉE */}
          {isCancelled ? (
            <FadeIn>
              <div className="flex items-start gap-4 rounded-2xl border border-red-200 bg-red-50 p-6">

                <XCircle
                  size={28}
                  className="shrink-0 text-red-600"
                />

                <div className="flex flex-col gap-2">

                  <h2 className="!m-0 !text-xl !text-red-800">
                    Commande annulée
                  </h2>

                  <p className="text-sm text-red-700">
                    Cette commande ne sera pas livrée.
                  </p>

                  <Link
                    href="/boutique"
                    className="mt-2 text-sm font-semibold text-red-800 underline"
                  >
                    Retourner à la boutique
                  </Link>

                </div>

              </div>
            </FadeIn>
          ) : (
            <FadeIn delay={0.15}>
              <div className="rounded-3xl border border-[#d5dfd9] bg-white p-6 shadow-sm md:p-8">

                <div className="mb-8 flex items-center gap-3">

                  <Truck
                    size={25}
                    className="text-brand"
                  />

                  <h2 className="!m-0 !text-xl">
                    Parcours de votre commande
                  </h2>

                </div>

                {/* PROGRESSION */}
                {currentStep >= 0 && (
                  <div className="mb-10 flex flex-col gap-3">

                    <div className="flex justify-between text-xs">

                      <span className="font-semibold text-brand">
                        Progression
                      </span>

                      <span className="muted">
                        Étape {currentStep + 1} sur {STEPS.length}
                      </span>

                    </div>

                    <div
                      role="progressbar"
                      aria-label="Progression de la commande"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={progress}
                      className="h-2.5 overflow-hidden rounded-full bg-[#e3ece7]"
                    >
                      <div
                        className="h-full origin-left rounded-full bg-brand motion-safe:animate-[mefTrackingProgress_900ms_ease-out_both]"
                        style={{
                          width: `${progress}%`,
                        }}
                      />
                    </div>

                  </div>
                )}

                {/* TIMELINE */}
                <ol className="m-0 list-none p-0">

                  {STEPS.map((step, index) => {
                    const Icon = step.icon;

                    const event = events.find(
                      (e) => e.status === step.status
                    );

                    const completed =
                      index < currentStep ||
                      (isDelivered &&
                        index === currentStep);

                    const active =
                      index === currentStep &&
                      !isDelivered;

                    const reached =
                      completed || active;

                    return (
                      <li
                        key={step.status}
                        aria-current={
                          active ? "step" : undefined
                        }
                        className="relative flex gap-4 pb-8 last:pb-0"
                      >

                        {/* LIGNE DE CONNEXION */}
                        {index < STEPS.length - 1 && (
                          <div
                            aria-hidden="true"
                            className={`absolute bottom-0 left-[23px] top-12 w-0.5 ${
                              completed
                                ? "bg-brand"
                                : "bg-[#d5dfd9]"
                            }`}
                          />
                        )}

                        {/* ICÔNE */}
                        <div
                          className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
                            completed
                              ? "bg-brand text-white"
                              : active
                                ? "bg-brand text-white ring-4 ring-[#e3ece7] motion-safe:animate-pulse"
                                : "bg-[#f6f8f6] text-[#84958b]"
                          }`}
                        >

                          {completed ? (
                            <Check size={22} />
                          ) : (
                            <Icon size={22} className={active ? "motion-safe:animate-pulse" : undefined} />
                          )}

                        </div>

                        {/* INFORMATIONS */}
                        <div className="flex min-w-0 flex-1 flex-col gap-2 pt-1">

                          <div className="flex flex-wrap items-center gap-2">

                            <strong
                              className={
                                reached
                                  ? "text-brand"
                                  : "text-[#84958b]"
                              }
                            >
                              {step.title}
                            </strong>

                            {active && (
                              <span className="rounded-full bg-[#e3ece7] px-2.5 py-1 text-[10px] font-bold uppercase text-brand">
                                Étape actuelle
                              </span>
                            )}

                          </div>

                          <p className="text-xs leading-relaxed text-[#52615a]">
                            {step.description}
                          </p>

                          <span className="text-xs font-medium text-[#52615a]">

                            {event
                              ? dateFr(event.createdAt)
                              : reached
                                ? "Date non renseignée"
                                : "À venir"}

                          </span>

                        </div>

                      </li>
                    );
                  })}

                </ol>

              </div>
            </FadeIn>
          )}

          {/* PAIEMENT EN ATTENTE */}
          {status === "PENDING" && (
            <FadeIn>
              <div className="flex items-start gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5">

                <RefreshCw
                  size={24}
                  className="shrink-0 text-amber-700 motion-safe:animate-spin"
                />

                <div className="flex flex-col gap-2">

                  <strong className="text-sm text-amber-900">
                    Confirmation du paiement en attente
                  </strong>

                  <p className="text-xs leading-relaxed text-amber-800">
                    Si vous venez de payer, la confirmation
                    peut prendre quelques instants.
                    Actualisez le suivi pour vérifier
                    votre statut.
                  </p>

                </div>

              </div>
            </FadeIn>
          )}

          {/* LIVREUR */}
          {isShipping && order.courierPhone && (
            <FadeIn delay={0.2}>
              <div className="rounded-3xl border border-[#d5dfd9] bg-white p-6 shadow-sm">

                <div className="flex items-center gap-4">

                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#e3ece7]">

                    <Truck
                      size={30}
                      className="text-brand motion-safe:animate-bounce"
                    />

                  </div>

                  <div className="flex flex-col gap-1">

                    <span className="muted">
                      Votre livreur
                    </span>

                    <h3 className="!m-0 !text-xl">
                      {order.courierName || "Service de livraison"}
                    </h3>

                    <span className="text-sm text-[#52615a]">
                      {order.courierPhone}
                    </span>

                  </div>

                </div>

                <a
                  href={`tel:${order.courierPhone}`}
                  className="btn full mt-6"
                >
                  <Phone size={18} />
                  Appeler mon livreur
                </a>

              </div>
            </FadeIn>
          )}

          {/* COMMANDE LIVRÉE */}
          {isDelivered && (
            <FadeIn delay={0.2}>
              <div className="flex flex-col items-center gap-5 rounded-3xl border border-[#d5dfd9] bg-[#e3ece7] p-8 text-center">

                <CheckCircle2
                  size={48}
                  strokeWidth={1.5}
                  className="text-brand"
                />

                <h2>Merci pour votre confiance !</h2>

                <p className="muted max-w-md">
                  Nous espérons que votre sélection
                  vous plaira. À très bientôt dans
                  l'univers Mèches en Folie.
                </p>

                <Link
                  href="/boutique"
                  className="btn"
                >
                  Continuer mes achats
                  <ArrowRight size={18} />
                </Link>

              </div>
            </FadeIn>
          )}

        </section>

        {/* RÉCAPITULATIF */}
        <aside className="flex min-w-0 flex-col gap-6 lg:sticky lg:top-28">

          <FadeIn delay={0.25}>
            <section className="flex flex-col gap-6 rounded-3xl border border-[#d5dfd9] bg-white p-6 shadow-sm md:p-8">

              <div className="flex items-center gap-3">

                <ReceiptText
                  size={25}
                  className="text-brand"
                />

                <div>
                  <h2 className="!m-0 !text-xl">
                    Détails de la commande
                  </h2>

                  <p className="muted mt-1">
                    {totalQuantity} article
                    {totalQuantity !== 1 ? "s" : ""}
                  </p>
                </div>

              </div>

              {/* ARTICLES */}
              <div className="flex flex-col gap-5">

                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3"
                  >

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e3ece7]">

                      <ShoppingBag
                        size={22}
                        className="text-brand"
                      />

                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-1">

                      <strong className="text-sm text-brand">
                        {item.name}
                      </strong>

                      <span className="muted">
                        {item.label}
                      </span>

                      <span className="text-xs text-[#52615a]">
                        {item.quantity} × {fcfa(item.price)}
                      </span>

                    </div>

                    <strong className="shrink-0 text-sm text-brand">
                      {fcfa(Number(item.price) * item.quantity)}
                    </strong>

                  </div>
                ))}

              </div>

              <div className="h-px bg-[#d5dfd9]" />

              {/* LIVRAISON */}
              <div className="flex items-center justify-between gap-3">

                <div className="flex items-center gap-2">

                  <MapPin
                    size={18}
                    className="text-brand"
                  />

                  <span className="muted">
                    Livraison ({order.commune})
                  </span>

                </div>

                <strong>
                  {fcfa(order.deliveryFee)}
                </strong>

              </div>

              <div className="h-px bg-[#d5dfd9]" />

              {/* TOTAL */}
              <div className="flex flex-wrap items-center justify-between gap-3">

                <span className="font-semibold">
                  Total de la commande
                </span>

                <strong className="text-2xl text-brand">
                  {fcfa(order.total)}
                </strong>

              </div>

            </section>
          </FadeIn>

          {/* CONFIDENTIALITÉ DU LIEN */}
          <FadeIn delay={0.3}>
            <div className="flex items-start gap-3 rounded-2xl border border-[#d5dfd9] bg-white p-5">

              <ShieldCheck
                size={24}
                className="shrink-0 text-brand"
              />

              <div className="flex flex-col gap-2">

                <strong className="text-sm text-brand">
                  Votre lien de suivi personnel
                </strong>

                <p className="text-xs leading-relaxed text-[#52615a]">
                  Conservez ce lien pour consulter votre
                  commande à tout moment. Toute personne
                  disposant de ce lien peut accéder
                  aux informations de suivi.
                  Ne le partagez qu'avec des personnes
                  de confiance.
                </p>

              </div>

            </div>
          </FadeIn>

        </aside>

      </div>
    </>
  );
}