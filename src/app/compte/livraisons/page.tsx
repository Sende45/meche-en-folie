import type { Metadata } from "next";
import Link from "next/link";

import {
  Truck,
  Package,
  PackageCheck,
  ArrowLeft,
  ArrowRight,
  MapPin,
  Phone,
  Clock3,
} from "lucide-react";

import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { FadeIn } from "@/components/animations/FadeIn";

import {
  STATUS_LABEL,
  dateFr,
  fcfa,
  orderRef,
} from "@/lib/format";

export const metadata: Metadata = {
  title: "Mes livraisons",
  robots: {
    index: false,
    follow: false,
  },
  referrer: "no-referrer",
};

const STATUS_STYLES: Record<string, string> = {
  PAID: "bg-blue-100 text-blue-800",
  PREPARING: "bg-violet-100 text-violet-800",
  SHIPPING: "bg-sky-100 text-sky-800",
  DELIVERED: "bg-emerald-100 text-emerald-800",
};

export default async function DeliveriesPage() {
  const user = await requireUser();

  const orders = await db.order.findMany({
    where: {
      userId: user.id,
      status: {
        in: ["PAID", "PREPARING", "SHIPPING", "DELIVERED"],
      },
    },
    include: {
      items: true,
      events: {
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const active = orders.filter(
    (order) => order.status !== "DELIVERED"
  );

  const delivered = orders.filter(
    (order) => order.status === "DELIVERED"
  );

  return (
    <div className="flex flex-col gap-8 py-8 md:py-12">

      <Link
        href="/compte"
        className="inline-flex w-fit items-center gap-2 text-sm font-semibold"
      >
        <ArrowLeft size={18} />
        Retour à mon compte
      </Link>

      <FadeIn>
        <section className="relative isolate overflow-hidden rounded-3xl bg-brand p-8 text-white md:p-12">

          <div
            aria-hidden="true"
            className="absolute -right-16 -top-24 -z-10 size-72 rounded-full bg-white/10"
          />

          <div className="flex flex-col items-start gap-4">

            <Truck size={42} className="text-gold" />

            <span className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
              Mon espace personnel
            </span>

            <h1 className="text-white!">
              Mes livraisons
            </h1>

            <p className="max-w-xl text-white/80">
              Retrouvez vos livraisons en cours
              et tout votre historique.
            </p>

          </div>
        </section>
      </FadeIn>

      {/* STATISTIQUES */}
      <div className="grid grid-cols-1! gap-4 sm:grid-cols-3!">

        {[
          {
            icon: Package,
            label: "Commandes payées",
            value: orders.length,
          },
          {
            icon: Truck,
            label: "En cours",
            value: active.length,
          },
          {
            icon: PackageCheck,
            label: "Livrées",
            value: delivered.length,
          },
        ].map((item, index) => (
          <FadeIn key={item.label} delay={index * 0.1}>
            <div className="flex h-full flex-col gap-4 rounded-2xl border border-[#d5dfd9] bg-white p-6">

              <div className="flex size-12 items-center justify-center rounded-xl bg-[#e3ece7]">
                <item.icon size={25} className="text-brand" />
              </div>

              <strong className="text-3xl text-brand">
                {item.value}
              </strong>

              <span className="muted">{item.label}</span>

            </div>
          </FadeIn>
        ))}

      </div>

      {/* LIVRAISONS */}
      {[
        {
          title: "Livraisons en cours",
          list: active,
          empty: "Aucune livraison en cours.",
        },
        {
          title: "Historique des livraisons",
          list: delivered,
          empty: "Aucune commande livrée pour le moment.",
        },
      ].map((section) => (
        <section key={section.title} className="flex flex-col gap-5">

          <FadeIn>
            <h2>{section.title}</h2>
          </FadeIn>

          {section.list.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[#d5dfd9] bg-white p-8 text-center">
              <p className="muted">{section.empty}</p>
            </div>
          )}

          {section.list.map((order, index) => (
            <FadeIn
              key={order.id}
              delay={Math.min(index * 0.1, 0.4)}
            >
              <article className="overflow-hidden rounded-3xl border border-[#d5dfd9] bg-white">

                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d5dfd9] bg-[#f6f8f6] p-6">

                  <div className="flex flex-col gap-2">
                    <strong className="text-lg text-brand">
                      {orderRef(order.number)}
                    </strong>

                    <span className="muted">
                      {dateFr(order.createdAt)}
                    </span>
                  </div>

                  <span
                    className={`rounded-full px-4 py-2 text-xs font-bold ${
                      STATUS_STYLES[order.status] ??
                      "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {STATUS_LABEL[order.status]}
                  </span>

                </div>

                <div className="flex flex-col gap-6 p-6">

                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex flex-col gap-1">
                        <strong>{item.name}</strong>
                        <span className="muted">{item.label}</span>
                        <span className="muted">
                          Quantité : {item.quantity}
                        </span>
                      </div>

                      <strong className="text-brand">
                        {fcfa(item.price * item.quantity)}
                      </strong>
                    </div>
                  ))}

                  <div className="h-px bg-[#d5dfd9]" />

                  <div className="flex items-start gap-3">
                    <MapPin size={22} className="shrink-0 text-brand" />

                    <div>
                      <strong>Adresse de livraison</strong>
                      <p className="muted">
                        {order.commune} — {order.landmark}
                      </p>
                    </div>
                  </div>

                  {order.status === "SHIPPING" &&
                    (order.courierName || order.courierPhone) && (
                      <div className="flex items-start gap-3">

                        <Phone size={22} className="shrink-0 text-brand" />

                        <div className="flex flex-col gap-1">
                          <strong>Votre livreur</strong>

                          <span className="muted">
                            {order.courierName}
                          </span>

                          {order.courierPhone && (
                            <a
                              href={`tel:${order.courierPhone}`}
                              className="text-sm font-semibold"
                            >
                              {order.courierPhone}
                            </a>
                          )}
                        </div>

                      </div>
                    )}

                  {order.events.length > 0 && (
                    <div className="flex items-start gap-3 rounded-xl bg-[#f6f8f6] p-4">

                      <Clock3 size={20} className="shrink-0 text-brand" />

                      <div>
                        <strong className="text-sm">
                          Dernière mise à jour
                        </strong>

                        <p className="muted">
                          {STATUS_LABEL[order.events[0].status]}
                          {" — "}
                          {dateFr(order.events[0].createdAt)}
                        </p>
                      </div>

                    </div>
                  )}

                  <div className="h-px bg-[#d5dfd9]" />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="muted">
                      Total de la commande
                    </span>

                    <strong className="text-xl text-brand">
                      {fcfa(order.total)}
                    </strong>
                  </div>

                  <Link
                    href={`/suivi/${order.trackingToken}`}
                    className="btn light full"
                  >
                    <Truck size={18} />

                    {order.status === "DELIVERED"
                      ? "Consulter les détails"
                      : "Suivre ma livraison"}

                    <ArrowRight size={18} />
                  </Link>

                </div>
              </article>
            </FadeIn>
          ))}

        </section>
      ))}

      <div className="flex justify-center">
        <Link href="/boutique" className="btn">
          Continuer mes achats
          <ArrowRight size={18} />
        </Link>
      </div>

    </div>
  );
}