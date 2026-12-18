
import type { Metadata } from "next";
import type { ReactNode } from "react";

import Link from "next/link";

import {
  ExternalLink,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { requireAdmin } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const metadata: Metadata = {
  title: {
    default: "Administration",
    template: "%s | Administration Mèches en Folie",
  },
  robots: {
    index: false,
    follow: false,
  },
  referrer: "no-referrer",
};

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireAdmin();

  return (
    <div className="min-h-screen bg-[#f6f8f6]">

      <div className="flex min-h-screen flex-col lg:flex-row">

        {/* NAVIGATION ADMIN */}
        <AdminSidebar />

        {/* ESPACE PRINCIPAL */}
        <div className="flex min-w-0 flex-1 flex-col">

          {/* HEADER ADMIN */}
          <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4 border-b border-[#d5dfd9] bg-white/95 px-5 py-4 backdrop-blur-xl md:px-8">

            <div className="flex flex-col gap-1">

              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#52615a]">
                Mèches en Folie
              </span>

              <div className="flex items-center gap-2">

                <ShieldCheck
                  size={18}
                  className="text-brand"
                />

                <strong className="text-sm text-brand">
                  Espace administration
                </strong>

              </div>

            </div>

            <div className="flex items-center gap-4">

              <Link
                href="/"
                className="hidden items-center gap-2 rounded-full border border-[#d5dfd9] px-4 py-2 text-xs font-semibold text-brand transition-colors hover:bg-[#e3ece7] sm:inline-flex"
              >
                Voir la boutique
                <ExternalLink size={15} />
              </Link>

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e3ece7]">

                <UserRound
                  size={20}
                  className="text-brand"
                />

              </div>

            </div>

          </header>

          {/* CONTENU DES PAGES */}
          <div className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 md:px-8 md:py-8">

            {children}

          </div>

          {/* FOOTER ADMIN */}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#d5dfd9] px-6 py-5 text-xs text-[#52615a]">

            <span>
              © {new Date().getFullYear()} Mèches en Folie
            </span>

            <span>
              Administration · Back-office
            </span>

          </footer>

        </div>

      </div>

    </div>
  );
}
