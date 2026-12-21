import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";

import {
  ShoppingBag,
  UserRound,
  Search,
  Home,
  Store,
  Images,
  MapPin,
  Heart,
} from "lucide-react";

import { cartCount } from "@/lib/cart";
import { WhatsAppButton } from "@/components/WhatsAppButton";

import "@fontsource/montserrat/400.css";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/playfair-display/700.css";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Mèches en Folie",
    template: "%s | Mèches en Folie",
  },
  description:
    "Découvrez notre collection de mèches, perruques, frontales, closures et accessoires à Abidjan.",
  applicationName: "Mèches en Folie",
};

const navigation = [
  {
    href: "/",
    label: "Accueil",
    icon: Home,
  },
  {
    href: "/boutique",
    label: "Boutique",
    icon: Store,
  },
  {
    href: "/a-propos",
    label: "À propos",
    icon: Heart,
  },
  {
    href: "/galerie",
    label: "Galerie",
    icon: Images,
  },
  {
    href: "/nos-boutiques",
    label: "Nos boutiques",
    icon: MapPin,
  },
];

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const count = await cartCount();

  return (
    <html lang="fr">
      <body className="flex min-h-screen flex-col gap-0!">

        {/* BARRE SUPÉRIEURE */}
        <div className="announcement-bar">
          <div className="announcement-track">
            <span className="announcement-text">
              Raw hair · Perruques · Frontales & Closures
            </span>
          </div>
        </div>

        {/* HEADER */}
        <header className="sticky! top-0 z-50 block! border-b border-[#c5a572]/40 bg-white/95 shadow-none! backdrop-blur-xl">

          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-2 md:px-8">

            {/* LOGO */}
            <Link
              href="/"
              className="flex shrink-0 items-center"
              aria-label="Mèches en Folie — Accueil"
            >
              <Image
                src="/logo.png"
                alt="Mèches en Folie"
                width={200}
                height={120}
                preload
                className="h-12! w-auto! object-contain md:h-16!"
              />
            </Link>

            {/* NAVIGATION DESKTOP */}
            <nav
              aria-label="Navigation principale"
              className="hidden! flex-1 items-center justify-center gap-5 lg:flex! xl:gap-9"
            >
              {navigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group relative whitespace-nowrap py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#12402f] transition-colors hover:text-[#9a7945] xl:text-xs"
                >
                  {item.label}

                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-1 h-px origin-center scale-x-0 bg-[#c5a572] transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                  />
                </Link>
              ))}
            </nav>

            {/* ACTIONS CLIENT */}
            <div className="flex shrink-0 items-center gap-1 text-[#12402f] sm:gap-2">

              {/* RECHERCHE */}
              <Link
                href="/boutique"
                aria-label="Rechercher un produit"
                className="flex size-10 items-center justify-center rounded-full transition-colors hover:bg-[#e3ece7]"
              >
                <Search
                  size={21}
                  strokeWidth={1.6}
                />
              </Link>

              {/* COMPTE */}
              <Link
                href="/compte"
                aria-label="Mon compte"
                className="flex size-10 items-center justify-center rounded-full transition-colors hover:bg-[#e3ece7]"
              >
                <UserRound
                  size={21}
                  strokeWidth={1.6}
                />
              </Link>

              {/* PANIER */}
              <Link
                href="/panier"
                aria-label={`Panier : ${count} article(s)`}
                className="relative flex size-10 items-center justify-center rounded-full bg-[#e3ece7] transition-colors hover:bg-[#d5dfd9]"
              >
                <ShoppingBag
                  size={21}
                  strokeWidth={1.6}
                />

                {count > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c5a572] px-1 text-[10px] font-bold text-[#12402f]">
                    {count}
                  </span>
                )}
              </Link>

            </div>

          </div>

          {/* NAVIGATION MOBILE ET TABLETTE */}
          <nav
            aria-label="Navigation mobile"
            className="flex! items-center justify-start gap-5 overflow-x-auto whitespace-nowrap border-t border-[#e3ece7] px-4 py-3 [scrollbar-width:none] sm:justify-center lg:hidden! [&::-webkit-scrollbar]:hidden"
          >
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-[#12402f] transition-colors hover:text-[#9a7945] sm:text-xs"
              >
                {item.label}
              </Link>
            ))}
          </nav>

        </header>

        {/* CONTENU PRINCIPAL */}
        <main
          className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 py-0! md:px-8 md:py-0!"
          style={{
            paddingBottom: 0,
            marginBottom: 0,
          }}
        >
          {children}
        </main>

        {/* FOOTER */}
        <footer
          className="mt-0! bg-[#12402f] text-white"
          style={{ marginTop: 0 }}
        >

          <div className="mx-auto grid max-w-7xl grid-cols-1! gap-10 px-6 py-14 sm:grid-cols-2! lg:grid-cols-4!">

            {/* PRÉSENTATION */}
            <div className="flex flex-col gap-5">

              <Link
                href="/"
                className="text-2xl font-bold text-[#c5a572]!"
                style={{
                  fontFamily: "'Playfair Display', serif",
                }}
              >
                Mèches en Folie
              </Link>

              <p className="text-sm leading-relaxed text-white/75">
                Découvrez nos Raw hair · Perruques · Frontales & Closures
              </p>

              <Link
                href="/nos-boutiques"
                className="flex items-center gap-2 text-sm text-white/80! transition-colors hover:text-[#c5a572]!"
              >
                <MapPin
                  size={18}
                  className="shrink-0 text-[#c5a572]"
                />

                Abidjan, Côte d&apos;Ivoire
              </Link>

              <Link
                href="/a-propos"
                className="w-fit text-sm font-semibold text-[#c5a572]! transition-colors hover:text-white!"
              >
                Découvrir notre histoire
              </Link>

            </div>

            {/* NAVIGATION */}
            <div
              className="flex flex-col items-start gap-4"
              style={{
                fontFamily: "'Montserrat', sans-serif",
              }}
            >

              <h3
                className="m-0! text-sm! font-semibold! uppercase tracking-normal! text-[#c5a572]!"
                style={{
                  fontFamily: "inherit",
                  color: "#c5a572",
                }}
              >
                Navigation
              </h3>

              {[
                {
                  href: "/",
                  label: "Accueil",
                },
                {
                  href: "/boutique",
                  label: "Notre boutique",
                },
                {
                  href: "/a-propos",
                  label: "Notre histoire",
                },
                {
                  href: "/galerie",
                  label: "Notre galerie",
                },
                {
                  href: "/nos-boutiques",
                  label: "Nos boutiques",
                },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block! visible! opacity-100! text-sm! font-normal! text-white! no-underline! transition-colors hover:text-[#c5a572]!"
                  style={{
                    color: "#ffffff",
                    fontFamily: "inherit",
                  }}
                >
                  {item.label}
                </Link>
              ))}

              {/* RÉSEAUX SOCIAUX */}
              <div className="mt-2 flex flex-col items-start gap-3">

                <span
                  className="text-sm! font-normal! normal-case! tracking-normal! text-white!"
                  style={{ color: "#ffffff" }}
                >
                  Suivez-nous
                </span>

                <div className="flex flex-wrap items-center gap-3">

                  {[
                    {
                      name: "Instagram",
                      href: "https://www.instagram.com/meches_en_folie?knvt=ZThhOW1ka2ZzeWo4",
                    },
                    {
                      name: "Facebook",
                      href: "https://www.facebook.com/mechesenfolies",
                    },
                    {
                      name: "TikTok",
                      href: "https://www.tiktok.com/@meches.en.folie?_r=1&_t=ZS-9CQHMtiUuDH",
                    },
                  ].map((social) => (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`Suivez-nous sur ${social.name}`}
                      aria-label={`Mèches en Folie sur ${social.name} (nouvel onglet)`}
                      className="group inline-flex! h-11! w-11! shrink-0 items-center! justify-center! rounded-full! border! border-[#c5a572]! bg-transparent! p-0! text-[#c5a572]! opacity-100! transition-all duration-300 hover:bg-[#c5a572]! hover:text-[#12402f]! motion-safe:hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c5a572]"
                    >
                      <svg
                        className="block! h-5! w-5! shrink-0 visible! opacity-100!"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >

                        {/* ICÔNE INSTAGRAM */}
                        {social.name === "Instagram" && (
                          <>
                            <rect
                              x="3"
                              y="3"
                              width="18"
                              height="18"
                              rx="5"
                            />

                            <circle
                              cx="12"
                              cy="12"
                              r="4"
                            />

                            <circle
                              cx="17.5"
                              cy="6.5"
                              r="0.8"
                            />
                          </>
                        )}

                        {/* ICÔNE FACEBOOK */}
                        {social.name === "Facebook" && (
                          <path
                            d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"
                          />
                        )}

                        {/* ICÔNE TIKTOK */}
                        {social.name === "TikTok" && (
                          <path
                            fill="currentColor"
                            stroke="none"
                            d="M19.589 6.686a4.793 4.793 0 0 1-3.77-4.245V2h-3.445v13.672a2.896 2.896 0 1 1-2-2.75V9.42a6.329 6.329 0 1 0 5.445 6.252V8.74a8.18 8.18 0 0 0 4.773 1.526V6.82a4.8 4.8 0 0 1-1.003-.134z"
                          />
                        )}

                      </svg>
                    </a>
                  ))}

                </div>

              </div>

            </div>

            {/* ESPACE CLIENT */}
            <div className="flex flex-col gap-4">

              <h3 className="m-0! text-sm! font-bold uppercase tracking-wider text-[#c5a572]!">
                Espace client
              </h3>

              <Link
                href="/compte"
                className="text-sm text-white/80! transition-colors hover:text-[#c5a572]!"
              >
                Mon compte
              </Link>

              <Link
                href="/panier"
                className="text-sm text-white/80! transition-colors hover:text-[#c5a572]!"
              >
                Mon panier
              </Link>

              <Link
                href="/compte"
                className="text-sm text-white/80! transition-colors hover:text-[#c5a572]!"
              >
                Mes commandes
              </Link>

              <Link
                href="/inscription"
                className="text-sm text-white/80! transition-colors hover:text-[#c5a572]!"
              >
                Créer un compte
              </Link>

              <Link
                href="/nos-boutiques"
                className="text-sm text-white/80! transition-colors hover:text-[#c5a572]!"
              >
                Nous contacter
              </Link>

            </div>

            {/* MOYENS DE PAIEMENT */}
            <div className="flex flex-col gap-4">

              <h3 className="m-0! text-sm! font-bold uppercase tracking-wider text-[#c5a572]!">
                Moyens de paiement
              </h3>

              <p className="text-sm leading-relaxed text-white/75">
                Retrouvez les moyens de paiement disponibles
                lors de votre commande.
              </p>

              <div className="flex flex-wrap gap-2">

                {[
                  "Wave",
                  "Orange Money",
                  "MTN MoMo",
                  "Moov Money",
                  "Carte bancaire",
                ].map((method) => (
                  <span
                    key={method}
                    className="rounded-md bg-white/10 px-3 py-2 text-xs font-semibold text-white"
                  >
                    {method}
                  </span>
                ))}

              </div>

            </div>

          </div>

          {/* COPYRIGHT */}
          <div className="border-t border-white/15 px-4 py-6 text-center">

            <p className="text-xs text-white/65">
              © {new Date().getFullYear()} Mèches en Folie.
              Tous droits réservés.
            </p>

          </div>

        </footer>

        {/* BOUTON WHATSAPP FLOTTANT */}
        <WhatsAppButton />

      </body>
    </html>
  );
}