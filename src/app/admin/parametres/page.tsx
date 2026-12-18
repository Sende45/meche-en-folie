import type { Metadata } from "next";

import {
  UserRound,
  LockKeyhole,
  Settings,
  ShieldCheck,
} from "lucide-react";

import { requireAdmin } from "@/lib/auth";
import { ActionForm } from "@/components/ActionForm";
import { PasswordInput } from "@/components/PasswordInput";

import {
  updateAdminProfile,
  updateAdminPassword,
} from "@/app/actions/admin-account";

export const metadata: Metadata = {
  title: "Paramètres du compte",
};

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{
    success?: string;
  }>;
}) {

  const admin = await requireAdmin();
  const params = await searchParams;

  return (
    <div className="flex flex-col gap-8">

      {/* TITRE DE LA PAGE */}

      <div className="flex flex-col gap-3">

        <Settings
          size={28}
          className="text-brand"
        />

        <h1>Paramètres du compte</h1>

        <p className="muted">
          Gérez vos identifiants et la sécurité
          de votre espace administrateur.
        </p>

      </div>

      {/* MESSAGE DE CONFIRMATION */}

      {params.success === "profile" && (
        <p
          role="status"
          className="rounded-xl bg-[#e3ece7] p-4 text-brand"
        >
          Informations enregistrées avec succès.
        </p>
      )}

      {/* CONTENEUR PRINCIPAL */}

      <div className="flex flex-col gap-6 xl:flex-row">

        {/* INFORMATIONS PERSONNELLES */}

        <section className="min-w-0 flex-1 rounded-2xl border border-[#d5dfd9] bg-white p-6 md:p-8">

          <div className="mb-6 flex items-center gap-3">

            <UserRound className="text-brand" />

            <h2 className="text-xl!">
              Informations personnelles
            </h2>

          </div>

          <ActionForm
            action={updateAdminProfile}
            submit="Enregistrer les modifications"
          >

            {/* NOM COMPLET */}

            <label htmlFor="admin-name">
              Nom complet
            </label>

            <input
              id="admin-name"
              name="name"
              defaultValue={admin.name}
              required
              maxLength={80}
            />

            {/* NUMERO DE TELEPHONE */}

            <label htmlFor="admin-phone">
              Numéro de téléphone (identifiant)
            </label>

            <input
              id="admin-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              defaultValue={admin.phone}
              required
            />

            {/* ADRESSE EMAIL */}

            <label htmlFor="admin-email">
              Adresse e-mail
            </label>

            <input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="email"
              defaultValue={admin.email ?? ""}
              required
            />

            {/* CONFIRMATION DE L'IDENTITE */}

            <label htmlFor="profile-password">
              Mot de passe actuel
            </label>

            <PasswordInput
              id="profile-password"
              name="currentPassword"
              autoComplete="current-password"
              placeholder="Confirmez votre identité"
              required
            />

          </ActionForm>

          <p className="mt-4 text-xs text-[#52615a]">
            Un changement de numéro nécessite
            une nouvelle connexion.
          </p>

        </section>

        {/* MODIFICATION DU MOT DE PASSE */}

        <section className="min-w-0 flex-1 rounded-2xl border border-[#d5dfd9] bg-white p-6 md:p-8">

          <div className="mb-6 flex items-center gap-3">

            <LockKeyhole className="text-brand" />

            <h2 className="text-xl!">
              Modifier le mot de passe
            </h2>

          </div>

          <ActionForm
            action={updateAdminPassword}
            submit="Modifier mon mot de passe"
          >

            {/* ANCIEN MOT DE PASSE */}

            <label htmlFor="current-password">
              Mot de passe actuel
            </label>

            <PasswordInput
              id="current-password"
              name="currentPassword"
              autoComplete="current-password"
              placeholder="Mot de passe actuel"
              required
            />

            {/* NOUVEAU MOT DE PASSE */}

            <label htmlFor="new-password">
              Nouveau mot de passe
            </label>

            <PasswordInput
              id="new-password"
              name="password"
              autoComplete="new-password"
              placeholder="8 caractères minimum"
              required
            />

            {/* CONFIRMATION */}

            <label htmlFor="confirmation">
              Confirmer le nouveau mot de passe
            </label>

            <PasswordInput
              id="confirmation"
              name="confirmation"
              autoComplete="new-password"
              placeholder="Confirmez le mot de passe"
              required
            />

          </ActionForm>

          <p className="mt-4 flex items-center gap-2 text-xs text-[#52615a]">

            <ShieldCheck size={18} />

            Vous devrez vous reconnecter
            après la modification.

          </p>

        </section>

      </div>

    </div>
  );
}