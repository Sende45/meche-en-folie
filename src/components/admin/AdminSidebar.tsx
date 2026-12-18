"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  MessageSquareHeart,
  ArrowUpRight,
  ChevronRight,
  Menu,
  X,
  Store,
  LogOut,
  ShieldCheck,
  UserRound,
  Settings,
} from "lucide-react";

import { logout } from "@/app/actions/auth";

const NAVIGATION = [
  {
    label: "Tableau de bord",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Commandes",
    href: "/admin/commandes",
    icon: ShoppingBag,
  },
  {
    label: "Produits et stock",
    href: "/admin/produits",
    icon: Package,
  },
  {
    label: "Avis et galerie",
    href: "/admin/avis",
    icon: MessageSquareHeart,
  },
  {
    label: "Paramètres",
    href: "/admin/parametres",
    icon: Settings,
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  function isActive(href: string) {
    if (href === "/admin") {
      return pathname === "/admin";
    }

    return (
      pathname === href ||
      pathname.startsWith(`${href}/`)
    );
  }

  function renderNavigation() {
    return (
      <div className="flex flex-col gap-2">

        {NAVIGATION.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`relative isolate flex items-center gap-3 overflow-hidden rounded-xl px-4 py-3.5 text-sm font-medium transition-colors ${
                active
                  ? "text-white!"
                  : "text-white/65! hover:bg-white/10 hover:text-white!"
              }`}
            >

              {active && (
                <motion.span
                  aria-hidden="true"
                  initial={false}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 -z-10 rounded-xl border border-white/10 bg-white/15"
                />
              )}

              {active && (
                <span className="absolute bottom-2 left-0 top-2 w-1 rounded-full bg-gold" />
              )}

              <Icon
                size={21}
                strokeWidth={1.7}
                className={
                  active
                    ? "shrink-0 text-gold"
                    : "shrink-0"
                }
              />

              <span className="flex-1">
                {item.label}
              </span>

              {active && (
                <ChevronRight
                  size={16}
                  className="text-gold"
                />
              )}

            </Link>
          );
        })}

      </div>
    );
  }

  function renderSidebarContent() {
    return (
      <div className="flex h-full flex-col gap-8 p-5">

        {/* IDENTITÉ */}

        <Link
          href="/admin"
          onClick={() => setOpen(false)}
          className="flex items-center gap-3 rounded-xl bg-white p-4"
        >

          <Image
            src="/logo.png"
            alt="Mèches en Folie"
            width={150}
            height={55}
            className="mx-auto h-auto max-h-14 w-auto object-contain"
          />

        </Link>

        <div className="flex items-center gap-2 px-3">

          <ShieldCheck
            size={17}
            className="text-gold"
          />

          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
            Espace gérante
          </span>

        </div>

        {/* MENU PRINCIPAL */}

        <nav
          aria-label="Navigation administrative"
          className="flex flex-col gap-4"
        >

          <span className="px-4 text-[10px] font-semibold uppercase tracking-widest text-white/50">
            Gestion de la boutique
          </span>

          {renderNavigation()}

        </nav>

        <div className="h-px bg-white/10" />

        {/* LIENS SECONDAIRES */}

        <nav
          aria-label="Accès rapides"
          className="flex flex-col gap-2"
        >

          <span className="mb-2 px-4 text-[10px] font-semibold uppercase tracking-widest text-white/50">
            Accès rapides
          </span>

          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/70! transition-colors hover:bg-white/10 hover:text-white!"
          >

            <Store size={20} />

            <span className="flex-1">
              Voir la boutique
            </span>

            <ArrowUpRight size={15} />

          </Link>

          <Link
            href="/compte"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/70! transition-colors hover:bg-white/10 hover:text-white!"
          >

            <UserRound size={20} />

            Mon compte

          </Link>

        </nav>

        {/* BAS DE SIDEBAR */}

        <div className="mt-auto flex flex-col gap-4">

          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold text-brand">

              <UserRound size={21} />

            </div>

            <div className="flex min-w-0 flex-col gap-1">

              <strong className="text-sm text-white">
                Administration
              </strong>

              <span className="text-[10px] uppercase tracking-wider text-white/50">
                Gérante
              </span>

            </div>

          </div>

          <form action={logout}>

            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/65 transition-colors hover:bg-red-500/15 hover:text-white"
            >

              <LogOut size={19} />

              Se déconnecter

            </button>

          </form>

        </div>

      </div>
    );
  }

  return (
    <>

      {/* SIDEBAR DESKTOP */}

      <aside className="sticky top-0 hidden h-dvh w-[260px] shrink-0 overflow-y-auto bg-[#0a2b1e] lg:block">

        {renderSidebarContent()}

      </aside>

      {/* BARRE MOBILE */}

      <div className="flex items-center justify-between bg-[#0a2b1e] px-5 py-4 lg:hidden">

        <Link
          href="/admin"
          className="flex items-center gap-3 text-white!"
        >

          <LayoutDashboard
            size={23}
            className="text-gold"
          />

          <div className="flex flex-col gap-1">

            <strong className="text-sm">
              Mèches en Folie
            </strong>

            <span className="text-[10px] uppercase tracking-widest text-white/50">
              Administration
            </span>

          </div>

        </Link>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label={
            open
              ? "Fermer le menu"
              : "Ouvrir le menu"
          }
          aria-expanded={open}
          aria-controls="admin-mobile-menu"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white"
        >

          {open ? (
            <X size={23} />
          ) : (
            <Menu size={23} />
          )}

        </button>

      </div>

      {/* MENU MOBILE ANIMÉ */}

      <AnimatePresence initial={false}>

        {open && (
          <motion.aside
            id="admin-mobile-menu"
            initial={
              reduceMotion
                ? false
                : { height: 0, opacity: 0 }
            }
            animate={{
              height: "auto",
              opacity: 1,
            }}
            exit={{
              height: 0,
              opacity: 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.25,
            }}
            className="overflow-hidden bg-[#0a2b1e] lg:hidden"
          >

            {renderSidebarContent()}

          </motion.aside>
        )}

      </AnimatePresence>

    </>
  );
}