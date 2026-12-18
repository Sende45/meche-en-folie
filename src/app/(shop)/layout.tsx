
import type { ReactNode } from "react";

import Link from "next/link";
import Image from "next/image";

import {
  House,
  ShoppingBag,
  Images,
  UserRound,
} from "lucide-react";

import { cartCount } from "@/lib/cart";

export default async function ShopLayout({
  children,
}: {
  children: ReactNode;
}) {
  const count = await cartCount();

  return (
    <>
      <header className="header">

        <Link href="/" aria-label="Accueil Mèches en Folie">

          <Image
            src="/logo.png"
            alt="Mèches en Folie"
            width={160}
            height={60}
            preload
            className="object-contain"
          />

        </Link>

        <Link
          href="/panier"
          className="btn light"
        >
          <ShoppingBag size={19} />
          Panier ({count})
        </Link>

      </header>

      <main className="main">
        {children}
      </main>

      <nav
        className="nav"
        aria-label="Navigation principale"
      >

        <Link href="/">
          <House size={21} />
          Accueil
        </Link>

        <Link href="/boutique">
          <ShoppingBag size={21} />
          Boutique
        </Link>

        <Link href="/galerie">
          <Images size={21} />
          Galerie
        </Link>

        <Link href="/compte">
          <UserRound size={21} />
          Compte
        </Link>

      </nav>
    </>
  );
}
