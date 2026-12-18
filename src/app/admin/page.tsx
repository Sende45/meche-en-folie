
import type { Metadata } from "next";
import Link from "next/link";

import {
  Wallet,
  ShoppingBag,
  Package,
  Truck,
  MessageSquareHeart,
  PackageOpen,
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  TrendingUp,
  TriangleAlert,
  LayoutDashboard,
  Clock3,
  Plus,
  Store,
} from "lucide-react";

import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

import {
  fcfa,
  dateFr,
  orderRef,
  STATUS_LABEL,
} from "@/lib/format";

import { FadeIn } from "@/components/animations/FadeIn";

export const metadata: Metadata = {
  title: "Tableau de bord",
};

export const dynamic = "force-dynamic";

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  PAID: "bg-emerald-100 text-emerald-800",
  PREPARING: "bg-violet-100 text-violet-800",
  SHIPPING: "bg-sky-100 text-sky-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

const PAID_STATUSES = [
  "PAID",
  "PREPARING",
  "SHIPPING",
  "DELIVERED",
] as const;

export default async function Dashboard() {
  await requireAdmin();

  const now = new Date();

  // Abidjan : UTC
  const month = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      1
    )
  );

  const nextMonth = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth() + 1,
      1
    )
  );

  const today = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate()
    )
  );

  const tomorrow = new Date(
    today.getTime() + 86400000
  );

  const sevenDaysAgo = new Date(
    today.getTime() - 6 * 86400000
  );

  const [
    toPrepare,
    shipping,
    reviews,
    lowStock,
    sales,
    recentOrders,
    weeklySales,
    lowStockVariants,
  ] = await Promise.all([

    // COMMANDES À PRÉPARER
    db.order.count({
      where: {
        status: {
          in: ["PAID", "PREPARING"],
        },
      },
    }),

    // COMMANDES EN LIVRAISON
    db.order.count({
      where: {
        status: "SHIPPING",
      },
    }),

    // AVIS EN ATTENTE
    db.review.count({
      where: {
        published: false,
      },
    }),

    // STOCKS FAIBLES
    db.variant.count({
      where: {
        active: true,
        stock: {
          lte: 2,
        },
      },
    }),

    // VENTES DU MOIS
    db.order.aggregate({
      where: {
        status: {
          in: [...PAID_STATUSES],
        },
        createdAt: {
          gte: month,
          lt: nextMonth,
        },
      },
      _sum: {
        total: true,
      },
      _count: true,
    }),

    // COMMANDES RÉCENTES
    db.order.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 6,
      select: {
        id: true,
        number: true,
        status: true,
        total: true,
        createdAt: true,
      },
    }),

    // VENTES DES 7 DERNIERS JOURS
    db.order.findMany({
      where: {
        status: {
          in: [...PAID_STATUSES],
        },
        createdAt: {
          gte: sevenDaysAgo,
          lt: tomorrow,
        },
      },
      select: {
        total: true,
        createdAt: true,
      },
    }),

    // VARIANTES À RÉAPPROVISIONNER
    db.variant.findMany({
      where: {
        active: true,
        stock: {
          lte: 2,
        },
      },
      orderBy: {
        stock: "asc",
      },
      take: 5,
      include: {
        product: {
          select: {
            name: true,
          },
        },
      },
    }),

  ]);

  // FORMATAGE DU MOIS
  const monthLabel = new Intl.DateTimeFormat(
    "fr-FR",
    {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }
  ).format(now);

  // CONSTRUCTION DES DONNÉES DU GRAPHIQUE
  const chartData = Array.from(
    { length: 7 },
    (_, index) => {
      const date = new Date(
        sevenDaysAgo.getTime() +
          index * 86400000
      );

      return {
        key: date.toISOString().slice(0, 10),
        label: new Intl.DateTimeFormat(
          "fr-FR",
          {
            day: "2-digit",
            month: "2-digit",
            timeZone: "UTC",
          }
        ).format(date),
        total: 0,
        orders: 0,
      };
    }
  );

  const chartByDate = new Map(
    chartData.map((day) => [day.key, day])
  );

  for (const order of weeklySales) {
    const key = order.createdAt
      .toISOString()
      .slice(0, 10);

    const day = chartByDate.get(key);

    if (day) {
      day.total += Number(order.total);
      day.orders += 1;
    }
  }

  const weekTotal = chartData.reduce(
    (sum, day) => sum + day.total,
    0
  );

  const maxSale = Math.max(
    1,
    ...chartData.map((day) => day.total)
  );

  const averageOrder =
    sales._count > 0
      ? Number(sales._sum.total ?? 0) /
        sales._count
      : 0;

  // INDICATEURS PRINCIPAUX
  const stats = [
    {
      label: "Ventes payées du mois",
      value: fcfa(sales._sum.total ?? 0),
      description: "Commandes créées ce mois",
      icon: Wallet,
      background: "bg-[#e3ece7]",
      color: "text-brand",
      href: "/admin/commandes",
    },
    {
      label: "Commandes payées",
      value: sales._count,
      description: "Ce mois",
      icon: ShoppingBag,
      background: "bg-[#e3ece7]",
      color: "text-brand",
      href: "/admin/commandes",
    },
    {
      label: "À préparer",
      value: toPrepare,
      description: "Commandes à traiter",
      icon: Package,
      background: "bg-amber-100",
      color: "text-amber-700",
      href: "/admin/commandes",
    },
    {
      label: "En livraison",
      value: shipping,
      description: "Colis en circulation",
      icon: Truck,
      background: "bg-sky-100",
      color: "text-sky-700",
      href: "/admin/commandes",
    },
    {
      label: "Avis en attente",
      value: reviews,
      description: "Avis à modérer",
      icon: MessageSquareHeart,
      background: "bg-violet-100",
      color: "text-violet-700",
      href: "/admin/avis",
    },
    {
      label: "Stocks faibles",
      value: lowStock,
      description: "2 unités ou moins",
      icon: PackageOpen,
      background: "bg-red-100",
      color: "text-red-700",
      href: "/admin/produits",
    },
  ];

  return (
    <div className="flex flex-col gap-8">

      {/* BANNIÈRE PRINCIPALE */}
      <FadeIn>
        <section className="relative isolate overflow-hidden rounded-3xl bg-brand p-6 text-white md:p-10">

          <div
            aria-hidden="true"
            className="absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-white/10"
          />

          <div
            aria-hidden="true"
            className="absolute -bottom-32 right-40 -z-10 h-72 w-72 rounded-full bg-white/5"
          />

          <div className="flex flex-wrap items-center justify-between gap-6">

            <div className="flex flex-col gap-4">

              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-gold">
                <LayoutDashboard size={17} />
                Business overview
              </span>

              <h1 className="m-0! text-3xl! text-white! md:text-4xl!">
                Tableau de bord
              </h1>

              <p className="text-sm text-white/80">
                Pilotez votre activité en un coup
                d&apos;œil.
              </p>

              <div className="flex items-center gap-2 text-sm capitalize">

                <CalendarDays
                  size={18}
                  className="text-gold"
                />

                {monthLabel}

              </div>

            </div>

            <div className="flex flex-wrap gap-3">

              <Link
                href="/admin/commandes"
                className="btn gold"
              >
                <ShoppingBag size={18} />
                Gérer les commandes
              </Link>

              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-semibold text-white! transition-colors hover:bg-white/10"
              >
                <Store size={18} />
                Voir la boutique
              </Link>

            </div>

          </div>

        </section>
      </FadeIn>

      {/* INDICATEURS */}
      <section
        aria-label="Indicateurs de performance"
        className="grid gap-4 grid-cols-1! sm:grid-cols-2! xl:grid-cols-3!"
      >

        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <FadeIn
              key={stat.label}
              delay={0.05 + index * 0.05}
              className="h-full"
            >
              <Link
                href={stat.href}
                className="group flex h-full flex-col gap-5 rounded-2xl border border-[#d5dfd9] bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md md:p-6"
              >

                <div className="flex items-center justify-between">

                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.background}`}
                  >
                    <Icon
                      size={24}
                      strokeWidth={1.7}
                      className={stat.color}
                    />
                  </div>

                  <ArrowUpRight
                    size={20}
                    className="text-[#84958b] transition-colors group-hover:text-brand"
                  />

                </div>

                <div className="flex flex-col gap-2">

                  <span className="text-xs font-medium text-[#52615a]">
                    {stat.label}
                  </span>

                  <strong className="break-words text-2xl font-bold text-brand md:text-3xl">
                    {stat.value}
                  </strong>

                  <span className="text-xs text-[#84958b]">
                    {stat.description}
                  </span>

                </div>

              </Link>
            </FadeIn>
          );
        })}

      </section>

      {/* GRAPHIQUE ET PERFORMANCE */}
      <div className="grid items-stretch gap-6 grid-cols-1! xl:grid-cols-[1.6fr_1fr]!">

        {/* GRAPHIQUE DES VENTES */}
        <FadeIn delay={0.15}>
          <section className="flex h-full flex-col gap-6 rounded-3xl border border-[#d5dfd9] bg-white p-5 shadow-sm md:p-7">

            <div className="flex flex-wrap items-start justify-between gap-4">

              <div className="flex flex-col gap-2">

                <div className="flex items-center gap-2">

                  <TrendingUp
                    size={23}
                    className="text-brand"
                  />

                  <h2 className="m-0! text-xl!">
                    Évolution des ventes
                  </h2>

                </div>

                <p className="muted">
                  Les 7 derniers jours
                </p>

              </div>

              <span className="rounded-full bg-[#e3ece7] px-4 py-2 text-xs font-semibold text-brand">
                7 jours
              </span>

            </div>

            <div className="flex flex-col gap-1">

              <span className="muted">
                Total des ventes
              </span>

              <strong className="text-3xl font-bold text-brand">
                {fcfa(weekTotal)}
              </strong>

            </div>

            {/* GRAPHIQUE */}
            {weekTotal === 0 ? (
              <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-2xl bg-[#f6f8f6] text-center">

                <TrendingUp
                  size={38}
                  className="text-[#84958b]"
                />

                <p className="muted">
                  Aucune vente payée sur cette période.
                </p>

              </div>
            ) : (
              <div className="flex min-w-0 flex-col gap-3">

                <div className="relative flex h-56 items-end justify-between gap-2 border-b border-[#d5dfd9] px-1 md:gap-4">

                  {/* LIGNES DE GRILLE */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex flex-col justify-between"
                  >
                    {Array.from(
                      { length: 5 },
                      (_, index) => (
                        <div
                          key={index}
                          className="w-full border-t border-dashed border-[#e3ece7]"
                        />
                      )
                    )}
                  </div>

                  {chartData.map((day, index) => {
                    const height =
                      (day.total / maxSale) * 100;

                    return (
                      <div
                        key={day.key}
                        tabIndex={0}
                        aria-label={`${day.label} : ${fcfa(day.total)}, ${day.orders} commandes`}
                        className="group relative z-10 flex h-full min-w-0 flex-1 items-end justify-center rounded-md focus-visible:outline-2 focus-visible:outline-brand"
                      >

                        <div
                          className={`w-full max-w-12 rounded-t-lg transition-colors ${
                            index === 6
                              ? "bg-gold"
                              : "bg-brand group-hover:bg-[#28654b]"
                          }`}
                          style={{
                            height: `${height}%`,
                          }}
                        />

                        {/* INFOBULLE */}
                        <div className="pointer-events-none absolute bottom-full left-1/2 z-20 hidden -translate-x-1/2 whitespace-nowrap rounded-xl bg-[#0a2b1e] px-3 py-2 text-center text-xs text-white shadow-lg group-hover:block group-focus:block">

                          <strong>
                            {fcfa(day.total)}
                          </strong>

                          <div className="mt-1 text-white/70">
                            {day.orders} commande(s)
                          </div>

                        </div>

                      </div>
                    );
                  })}

                </div>

                {/* DATES */}
                <div className="flex justify-between gap-2 md:gap-4">

                  {chartData.map((day) => (
                    <span
                      key={day.key}
                      className="flex-1 text-center text-[10px] text-[#52615a] md:text-xs"
                    >
                      {day.label}
                    </span>
                  ))}

                </div>

              </div>
            )}

            <p className="text-xs text-[#52615a]">
              Ventes regroupées par date de création
              des commandes payées.
            </p>

          </section>
        </FadeIn>

        {/* PERFORMANCE COMMERCIALE */}
        <FadeIn delay={0.2}>
          <section className="flex h-full flex-col gap-6 rounded-3xl border border-[#d5dfd9] bg-white p-5 shadow-sm md:p-7">

            <div className="flex items-center gap-3">

              <Wallet
                size={24}
                className="text-brand"
              />

              <h2 className="m-0! text-xl!">
                Performance du mois
              </h2>

            </div>

            <div className="rounded-2xl bg-[#f6f8f6] p-5">

              <span className="muted">
                Panier moyen
              </span>

              <div className="mt-3 text-3xl font-bold text-brand">
                {fcfa(Math.round(averageOrder))}
              </div>

              <p className="mt-2 text-xs text-[#52615a]">
                Montant moyen par commande payée,
                livraison comprise.
              </p>

            </div>

            <div className="flex items-center justify-between gap-3">

              <span className="muted">
                Commandes payées
              </span>

              <strong className="text-brand">
                {sales._count}
              </strong>

            </div>

            <div className="h-px bg-[#d5dfd9]" />

            <div className="flex items-center justify-between gap-3">

              <span className="muted">
                Ventes du mois
              </span>

              <strong className="text-brand">
                {fcfa(sales._sum.total ?? 0)}
              </strong>

            </div>

            <div className="mt-auto">

              <Link
                href="/admin/commandes"
                className="btn light full"
              >
                Consulter les commandes
                <ArrowRight size={17} />
              </Link>

            </div>

          </section>
        </FadeIn>

      </div>

      {/* COMMANDES RÉCENTES */}
      <FadeIn delay={0.25}>
        <section className="overflow-hidden rounded-3xl border border-[#d5dfd9] bg-white shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d5dfd9] p-5 md:p-7">

            <div className="flex items-center gap-3">

              <ShoppingBag
                size={25}
                className="text-brand"
              />

              <div>

                <h2 className="m-0! text-xl!">
                  Commandes récentes
                </h2>

                <p className="muted mt-1">
                  Les dernières commandes enregistrées
                </p>

              </div>

            </div>

            <Link
              href="/admin/commandes"
              className="btn light"
            >
              Voir toutes
              <ArrowRight size={17} />
            </Link>

          </div>

          {recentOrders.length === 0 ? (
            <div className="flex flex-col items-center gap-3 p-10 text-center">

              <ShoppingBag
                size={40}
                className="text-[#84958b]"
              />

              <p className="muted">
                Aucune commande enregistrée.
              </p>

            </div>
          ) : (
            <div className="overflow-x-auto">

              <table className="w-full min-w-[650px] border-collapse text-left">

                <thead className="bg-[#f6f8f6]">

                  <tr className="text-xs uppercase tracking-wider text-[#52615a]">

                    <th className="px-6 py-4">
                      Commande
                    </th>

                    <th className="px-6 py-4">
                      Date
                    </th>

                    <th className="px-6 py-4">
                      Montant
                    </th>

                    <th className="px-6 py-4">
                      Statut
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="border-t border-[#e3ece7] transition-colors hover:bg-[#f6f8f6]"
                    >

                      <td className="px-6 py-5">

                        <strong className="text-sm text-brand">
                          {orderRef(order.number)}
                        </strong>

                      </td>

                      <td className="px-6 py-5 text-xs text-[#52615a]">
                        {dateFr(order.createdAt)}
                      </td>

                      <td className="px-6 py-5 text-sm font-semibold text-brand">
                        {fcfa(order.total)}
                      </td>

                      <td className="px-6 py-5">

                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
                            STATUS_STYLES[order.status] ??
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {STATUS_LABEL[order.status] ??
                            order.status}
                        </span>

                      </td>

                    </tr>
                  ))}

                </tbody>

              </table>

            </div>
          )}

        </section>
      </FadeIn>

      {/* ALERTES ET ACTIONS RAPIDES */}
      <div className="grid items-start gap-6 grid-cols-1! xl:grid-cols-[1.4fr_1fr]!">

        {/* STOCKS FAIBLES */}
        <FadeIn delay={0.3}>
          <section className="flex flex-col gap-6 rounded-3xl border border-[#d5dfd9] bg-white p-5 shadow-sm md:p-7">

            <div className="flex items-center gap-3">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-100">

                <TriangleAlert
                  size={24}
                  className="text-amber-700"
                />

              </div>

              <div>

                <h2 className="m-0! text-xl!">
                  Alertes de stock
                </h2>

                <p className="muted mt-1">
                  Variantes à réapprovisionner
                </p>

              </div>

            </div>

            {lowStockVariants.length === 0 ? (
              <div className="rounded-xl bg-[#e3ece7] p-4 text-sm text-brand">
                Aucune variante active avec un stock
                inférieur ou égal à 2.
              </div>
            ) : (
              <div className="flex flex-col gap-4">

                {lowStockVariants.map((variant) => (
                  <div
                    key={variant.id}
                    className="flex flex-wrap items-center gap-3 rounded-xl border border-[#d5dfd9] p-4"
                  >

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e3ece7]">

                      <Package
                        size={22}
                        className="text-brand"
                      />

                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-1">

                      <strong className="text-sm">
                        {variant.product.name}
                      </strong>

                      <span className="muted">
                        {variant.label}
                      </span>

                    </div>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        variant.stock <= 0
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {variant.stock <= 0
                        ? "Rupture"
                        : `${variant.stock} restant(s)`}
                    </span>

                  </div>
                ))}

              </div>
            )}

            <Link
              href="/admin/produits"
              className="btn light full"
            >
              Gérer les stocks ({lowStock})
              <ArrowRight size={18} />
            </Link>

          </section>
        </FadeIn>

        {/* ACTIONS RAPIDES */}
        <FadeIn delay={0.35}>
          <section className="flex flex-col gap-5 rounded-3xl border border-[#d5dfd9] bg-white p-5 shadow-sm md:p-7">

            <h2 className="m-0! text-xl!">
              Actions rapides
            </h2>

            {[
              {
                title: "Gérer les produits",
                description: "Catalogue, prix et variantes",
                icon: Plus,
                href: "/admin/produits",
              },
              {
                title: "Traiter les commandes",
                description: `${toPrepare} à préparer`,
                icon: Clock3,
                href: "/admin/commandes",
              },
              {
                title: "Modérer les avis",
                description: `${reviews} en attente`,
                icon: MessageSquareHeart,
                href: "/admin/avis",
              },
              {
                title: "Voir la boutique",
                description: "Consulter le site client",
                icon: Store,
                href: "/",
              },
            ].map((action) => {
              const Icon = action.icon;

              return (
                <Link
                  key={action.title}
                  href={action.href}
                  className="group flex items-center gap-4 rounded-xl border border-[#d5dfd9] p-4 transition-colors hover:bg-[#f6f8f6]"
                >

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e3ece7]">

                    <Icon
                      size={22}
                      className="text-brand"
                    />

                  </div>

                  <div className="flex min-w-0 flex-1 flex-col gap-1">

                    <strong className="text-sm text-brand">
                      {action.title}
                    </strong>

                    <span className="text-xs text-[#52615a]">
                      {action.description}
                    </span>

                  </div>

                  <ArrowRight
                    size={18}
                    className="shrink-0 text-[#84958b] transition-transform group-hover:translate-x-1"
                  />

                </Link>
              );
            })}

          </section>
        </FadeIn>

      </div>

    </div>
  );
}
