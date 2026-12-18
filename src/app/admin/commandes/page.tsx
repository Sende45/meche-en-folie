
import type { Metadata } from "next";
import Link from "next/link";

import {
  ShoppingBag,
  Package,
  Truck,
  CreditCard,
  Search,
  UserRound,
  Phone,
  MapPin,
  CalendarDays,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  SearchX,
  ReceiptText,
  ExternalLink,
  X,
} from "lucide-react";

import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

import {
  NEXT_STATUS,
  STATUS_LABEL,
  dateFr,
  fcfa,
  orderRef,
} from "@/lib/format";

import { FadeIn } from "@/components/animations/FadeIn";
import { OrderStatusForm } from "@/components/admin/OrderStatusForm";

export const metadata: Metadata = {
  title: "Gestion des commandes",
};

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

const STATUSES = [
  "PENDING",
  "PAID",
  "PREPARING",
  "SHIPPING",
  "DELIVERED",
  "CANCELLED",
] as const;

type OrderStatus = (typeof STATUSES)[number];

const STATUS_STYLES: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  PAID: "bg-emerald-100 text-emerald-800",
  PREPARING: "bg-violet-100 text-violet-800",
  SHIPPING: "bg-sky-100 text-sky-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

type AdminOrdersProps = {
  searchParams: Promise<{
    q?: string | string[];
    statut?: string | string[];
    page?: string | string[];
  }>;
};

export default async function AdminOrders({
  searchParams,
}: AdminOrdersProps) {
  await requireAdmin();

  const params = await searchParams;

  const q =
    typeof params.q === "string"
      ? params.q.trim().slice(0, 100)
      : "";

  const status = STATUSES.find(
    (value) => value === params.statut
  );

  const requestedPage =
    typeof params.page === "string"
      ? Number(params.page)
      : 1;

  const page =
    Number.isSafeInteger(requestedPage) &&
    requestedPage > 0
      ? requestedPage
      : 1;

  // FILTRES PRISMA
  const where = {
    ...(status ? { status } : {}),

    ...(q
      ? {
          OR: [
            {
              recipient: {
                contains: q,
                mode: "insensitive" as const,
              },
            },
            {
              phone: {
                contains: q,
              },
            },
            {
              commune: {
                contains: q,
                mode: "insensitive" as const,
              },
            },
          ],
        }
      : {}),
  };

  const [
    totalOrders,
    filteredCount,
    statusCounts,
  ] = await Promise.all([

    db.order.count(),

    db.order.count({ where }),

    db.order.groupBy({
      by: ["status"],
      _count: {
        _all: true,
      },
    }),

  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCount / PAGE_SIZE)
  );

  const currentPage = Math.min(
    page,
    totalPages
  );

  const orders = await db.order.findMany({
    where,
    include: {
      items: true,
    },
    orderBy: [
      { createdAt: "desc" },
      { id: "desc" },
    ],
    skip: (currentPage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });

  const counts = Object.fromEntries(
    statusCounts.map((item) => [
      item.status,
      item._count._all,
    ])
  );

  const count = (value: OrderStatus) =>
    counts[value] ?? 0;

  const stats = [
    {
      label: "Total commandes",
      value: totalOrders,
      icon: ShoppingBag,
      style: "bg-[#e3ece7] text-brand",
    },
    {
      label: "À préparer",
      value: count("PAID") + count("PREPARING"),
      icon: Package,
      style: "bg-violet-100 text-violet-700",
    },
    {
      label: "En livraison",
      value: count("SHIPPING"),
      icon: Truck,
      style: "bg-sky-100 text-sky-700",
    },
    {
      label: "À payer",
      value: count("PENDING"),
      icon: CreditCard,
      style: "bg-amber-100 text-amber-700",
    },
  ];

  function ordersUrl(
    selectedStatus?: OrderStatus,
    selectedPage = 1
  ) {
    const query = new URLSearchParams();

    if (q) {
      query.set("q", q);
    }

    if (selectedStatus) {
      query.set("statut", selectedStatus);
    }

    if (selectedPage > 1) {
      query.set("page", String(selectedPage));
    }

    const value = query.toString();

    return value
      ? `/admin/commandes?${value}`
      : "/admin/commandes";
  }

  return (
    <div className="flex flex-col gap-8">

      {/* BANNIÈRE */}
      <FadeIn>
        <section className="relative isolate overflow-hidden rounded-3xl bg-brand p-6 text-white md:p-10">

          <div
            aria-hidden="true"
            className="absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full bg-white/10"
          />

          <div className="flex flex-wrap items-center justify-between gap-6">

            <div className="flex flex-col gap-4">

              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-gold">
                <ClipboardList size={17} />
                Order management
              </span>

              <h1 className="m-0! text-3xl! text-white! md:text-4xl!">
                Gestion des commandes
              </h1>

              <p className="text-sm text-white/80">
                Gérez vos ventes, vos préparations
                et vos livraisons.
              </p>

            </div>

            <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-white/20 bg-white/10">

              <ShoppingBag
                size={48}
                strokeWidth={1.4}
              />

            </div>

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
              <div className="flex h-full flex-col gap-4 rounded-2xl border border-[#d5dfd9] bg-white p-5 shadow-sm">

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

      {/* RECHERCHE ET FILTRES */}
      <FadeIn delay={0.1}>
        <section className="flex flex-col gap-5 rounded-2xl border border-[#d5dfd9] bg-white p-5 shadow-sm">

          <form
            action="/admin/commandes"
            method="GET"
            className="flex flex-wrap items-center gap-3"
          >

            {status && (
              <input
                type="hidden"
                name="statut"
                value={status}
              />
            )}

            <div className="relative min-w-[180px] flex-1">

              <Search
                size={20}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#52615a]"
              />

              <input
                name="q"
                defaultValue={q}
                placeholder="Nom, téléphone, commune..."
                aria-label="Rechercher une commande"
                className="w-full pl-12!"
              />

            </div>

            <button
              type="submit"
              className="btn"
            >
              <Search size={17} />
              Rechercher
            </button>

            {(q || status) && (
              <Link
                href="/admin/commandes"
                className="btn light"
              >
                <X size={17} />
                Réinitialiser
              </Link>
            )}

          </form>

          <div className="h-px bg-[#d5dfd9]" />

          {/* FILTRES PAR STATUT */}
          <nav
            aria-label="Filtrer les commandes"
            className="flex flex-wrap gap-2"
          >

            <Link
              href={ordersUrl()}
              aria-current={
                !status ? "page" : undefined
              }
              className={
                !status ? "btn" : "btn light"
              }
            >
              Toutes ({totalOrders})
            </Link>

            {STATUSES.map((value) => (
              <Link
                key={value}
                href={ordersUrl(value)}
                aria-current={
                  status === value
                    ? "page"
                    : undefined
                }
                className={
                  status === value
                    ? "btn"
                    : "btn light"
                }
              >
                {STATUS_LABEL[value]}
                {" "}
                ({count(value)})
              </Link>
            ))}

          </nav>

        </section>
      </FadeIn>

      {/* RÉSULTATS */}
      <div className="flex flex-wrap items-center justify-between gap-3">

        <div>

          <h2>Liste des commandes</h2>

          <p className="muted">
            {filteredCount} commande
            {filteredCount !== 1 ? "s" : ""}
            {q ? ` pour « ${q} »` : ""}
          </p>

        </div>

        <span className="text-xs font-medium text-[#52615a]">
          Page {currentPage} sur {totalPages}
        </span>

      </div>

      {/* AUCUN RÉSULTAT */}
      {orders.length === 0 && (
        <FadeIn>
          <div className="flex flex-col items-center gap-5 rounded-3xl border border-dashed border-[#d5dfd9] bg-white p-10 text-center">

            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#e3ece7]">

              <SearchX
                size={36}
                className="text-brand"
              />

            </div>

            <h2>Aucune commande trouvée</h2>

            <p className="muted">
              {q || status
                ? "Essayez de modifier vos critères de recherche."
                : "Les nouvelles commandes apparaîtront ici."}
            </p>

            {(q || status) && (
              <Link
                href="/admin/commandes"
                className="btn light"
              >
                Afficher toutes les commandes
              </Link>
            )}

          </div>
        </FadeIn>
      )}

      {/* FICHES COMMANDES */}
      <div className="flex flex-col gap-5">

        {orders.map((order, index) => {
          const quantity = order.items.reduce(
            (sum, item) => sum + item.quantity,
            0
          );

          const nextStatuses =
            NEXT_STATUS[order.status] ?? [];

          return (
            <FadeIn
              key={order.id}
              delay={Math.min(index * 0.04, 0.3)}
            >
              <article className="overflow-hidden rounded-3xl border border-[#d5dfd9] bg-white shadow-sm">

                <details className="group">

                  {/* EN-TÊTE REPLIABLE */}
                  <summary className="flex cursor-pointer list-none flex-wrap items-center gap-4 p-5 transition-colors hover:bg-[#f6f8f6] [&::-webkit-details-marker]:hidden md:p-6">

                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#e3ece7]">

                      <ShoppingBag
                        size={26}
                        className="text-brand"
                      />

                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-2">

                      <strong className="text-lg text-brand">
                        {orderRef(order.number)}
                      </strong>

                      <span className="text-sm font-medium">
                        {order.recipient}
                      </span>

                      <span className="muted">
                        {dateFr(order.createdAt)}
                        {" · "}
                        {quantity} article(s)
                      </span>

                    </div>

                    <div className="flex flex-col items-end gap-3">

                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                          STATUS_STYLES[order.status] ??
                          "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {STATUS_LABEL[order.status]}
                      </span>

                      <strong className="text-lg text-brand">
                        {fcfa(order.total)}
                      </strong>

                    </div>

                    <ChevronRight
                      size={22}
                      className="shrink-0 text-[#84958b] transition-transform group-open:rotate-90"
                    />

                  </summary>

                  {/* DÉTAILS */}
                  <div className="flex flex-col gap-6 border-t border-[#d5dfd9] p-5 md:p-6">

                    {/* CLIENTE ET LIVRAISON */}
                    <div className="grid gap-4 grid-cols-1! md:grid-cols-2!">

                      {/* CLIENTE */}
                      <section className="flex flex-col gap-4 rounded-2xl bg-[#f6f8f6] p-5">

                        <div className="flex items-center gap-2">

                          <UserRound
                            size={21}
                            className="text-brand"
                          />

                          <h3 className="m-0! text-base!">
                            Informations cliente
                          </h3>

                        </div>

                        <div className="flex flex-col gap-1">

                          <span className="muted">
                            Destinataire
                          </span>

                          <strong>
                            {order.recipient}
                          </strong>

                        </div>

                        <a
                          href={`tel:${order.phone}`}
                          className="inline-flex items-center gap-2 text-sm font-semibold text-brand"
                        >
                          <Phone size={17} />
                          {order.phone}
                        </a>

                        <div className="flex items-center gap-2 text-xs text-[#52615a]">

                          <CalendarDays size={16} />

                          {dateFr(order.createdAt)}

                        </div>

                      </section>

                      {/* ADRESSE */}
                      <section className="flex flex-col gap-4 rounded-2xl bg-[#f6f8f6] p-5">

                        <div className="flex items-center gap-2">

                          <MapPin
                            size={21}
                            className="text-brand"
                          />

                          <h3 className="m-0! text-base!">
                            Adresse de livraison
                          </h3>

                        </div>

                        <div className="flex flex-col gap-1">

                          <span className="muted">
                            Commune
                          </span>

                          <strong>
                            {order.commune}
                          </strong>

                        </div>

                        <div className="flex flex-col gap-1">

                          <span className="muted">
                            Repère
                          </span>

                          <p className="break-words text-sm">
                            {order.landmark}
                          </p>

                        </div>

                      </section>

                    </div>

                    {/* ARTICLES */}
                    <section className="flex flex-col gap-5 rounded-2xl border border-[#d5dfd9] p-5">

                      <div className="flex items-center gap-2">

                        <ReceiptText
                          size={22}
                          className="text-brand"
                        />

                        <h3 className="m-0! text-lg!">
                          Articles commandés
                        </h3>

                      </div>

                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex flex-wrap items-center gap-3"
                        >

                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e3ece7]">

                            <Package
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
                              {item.quantity}
                              {" × "}
                              {fcfa(item.price)}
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

                      <div className="flex items-center justify-between gap-3">

                        <span className="muted">
                          Frais de livraison
                        </span>

                        <strong>
                          {fcfa(order.deliveryFee)}
                        </strong>

                      </div>

                      <div className="h-px bg-[#d5dfd9]" />

                      <div className="flex flex-wrap items-center justify-between gap-3">

                        <strong>
                          Total de la commande
                        </strong>

                        <strong className="text-2xl text-brand">
                          {fcfa(order.total)}
                        </strong>

                      </div>

                    </section>

                    {/* LIVREUR DÉJÀ AFFECTÉ */}
                    {(order.courierName ||
                      order.courierPhone) && (
                      <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#d5dfd9] bg-[#f6f8f6] p-5">

                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e3ece7]">

                          <Truck
                            size={25}
                            className="text-brand"
                          />

                        </div>

                        <div className="flex flex-1 flex-col gap-1">

                          <span className="muted">
                            Livreur affecté
                          </span>

                          <strong>
                            {order.courierName ||
                              "Non renseigné"}
                          </strong>

                        </div>

                        {order.courierPhone && (
                          <a
                            href={`tel:${order.courierPhone}`}
                            className="btn light"
                          >
                            <Phone size={17} />
                            {order.courierPhone}
                          </a>
                        )}

                      </section>
                    )}

                    {/* MISE À JOUR DU STATUT */}
                    {nextStatuses.length > 0 && (
                      <OrderStatusForm
                        orderId={order.id}
                        currentStatus={order.status}
                        currentLabel={
                          STATUS_LABEL[order.status]
                        }
                        courierName={
                          order.courierName ?? ""
                        }
                        courierPhone={
                          order.courierPhone ?? ""
                        }
                        nextStatuses={nextStatuses.map(
                          (value) => ({
                            value,
                            label: STATUS_LABEL[value],
                          })
                        )}
                      />
                    )}

                    {/* LIEN DE SUIVI */}
                    <Link
                      href={`/suivi/${order.trackingToken}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn light full"
                    >
                      <ExternalLink size={18} />
                      Consulter le suivi client
                      <ArrowUpRight size={17} />
                    </Link>

                  </div>

                </details>

              </article>
            </FadeIn>
          );
        })}

      </div>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <nav
          aria-label="Pagination des commandes"
          className="flex flex-wrap items-center justify-center gap-4"
        >

          {currentPage > 1 ? (
            <Link
              href={ordersUrl(
                status,
                currentPage - 1
              )}
              className="btn light"
            >
              <ChevronLeft size={18} />
              Précédent
            </Link>
          ) : (
            <button
              disabled
              className="btn light opacity-40"
            >
              <ChevronLeft size={18} />
              Précédent
            </button>
          )}

          <span className="rounded-xl border border-[#d5dfd9] bg-white px-5 py-3 text-sm font-bold text-brand">
            {currentPage} / {totalPages}
          </span>

          {currentPage < totalPages ? (
            <Link
              href={ordersUrl(
                status,
                currentPage + 1
              )}
              className="btn light"
            >
              Suivant
              <ChevronRight size={18} />
            </Link>
          ) : (
            <button
              disabled
              className="btn light opacity-40"
            >
              Suivant
              <ChevronRight size={18} />
            </button>
          )}

        </nav>
      )}

    </div>
  );
}
