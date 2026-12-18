"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, destroySession } from "@/lib/auth";
import { db } from "@/lib/db";
import type { FormState } from "./auth";

const phone = z
  .string()
  .transform((v) =>
    v.replace(/[\s.-]/g, "").replace(/^\+225/, "")
  )
  .pipe(
    z.string().regex(
      /^\d{10}$/,
      "Numéro à 10 chiffres requis"
    )
  );

const profileSchema = z.object({
  name: z.string().trim().min(2, "Nom requis").max(80),
  phone,
  email: z.string().trim().email("E-mail invalide").max(254),
  currentPassword: z.string().min(
    1,
    "Mot de passe actuel requis"
  ),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(
    1,
    "Mot de passe actuel requis"
  ),

  password: z.string()
    .min(8, "8 caractères minimum")
    .refine(
      (v) => Buffer.byteLength(v, "utf8") <= 72,
      "Mot de passe trop long"
    ),

  confirmation: z.string(),

}).refine(
  (v) => v.password === v.confirmation,
  {
    message: "Les mots de passe ne correspondent pas",
  }
);

// MODIFIER LES INFORMATIONS ADMINISTRATEUR

export async function updateAdminProfile(
  _: FormState,
  form: FormData
): Promise<FormState> {

  const admin = await requireAdmin();

  const parsed = profileSchema.safeParse(
    Object.fromEntries(form)
  );

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0].message,
    };
  }

  const { currentPassword, ...data } = parsed.data;

  const validPassword = await bcrypt.compare(
    currentPassword,
    admin.passwordHash
  );

  if (!validPassword) {
    return {
      error: "Mot de passe actuel incorrect",
    };
  }

  try {

    const existing = await db.user.findUnique({
      where: {
        phone: data.phone,
      },
    });

    if (existing && existing.id !== admin.id) {
      return {
        error: "Ce numéro est déjà utilisé",
      };
    }

    const result = await db.user.updateMany({
      where: {
        id: admin.id,
        role: "ADMIN",
        passwordHash: admin.passwordHash,
      },
      data,
    });

    if (!result.count) {
      return {
        error: "Compte modifié entre-temps. Réessayez.",
      };
    }

  } catch (error) {

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return {
        error: "Ce numéro est déjà utilisé",
      };
    }

    return {
      error: "Enregistrement impossible",
    };
  }

  revalidatePath("/", "layout");

  if (data.phone !== admin.phone) {
    await destroySession();
    redirect("/connexion");
  }

  redirect("/admin/parametres?success=profile");
}

// MODIFIER LE MOT DE PASSE ADMINISTRATEUR

export async function updateAdminPassword(
  _: FormState,
  form: FormData
): Promise<FormState> {

  const admin = await requireAdmin();

  const parsed = passwordSchema.safeParse(
    Object.fromEntries(form)
  );

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0].message,
    };
  }

  const validPassword = await bcrypt.compare(
    parsed.data.currentPassword,
    admin.passwordHash
  );

  if (!validPassword) {
    return {
      error: "Mot de passe actuel incorrect",
    };
  }

  const passwordHash = await bcrypt.hash(
    parsed.data.password,
    12
  );

  const result = await db.user.updateMany({
    where: {
      id: admin.id,
      role: "ADMIN",
      passwordHash: admin.passwordHash,
    },
    data: {
      passwordHash,
    },
  });

  if (!result.count) {
    return {
      error: "Compte modifié entre-temps. Réessayez.",
    };
  }

  await destroySession();

  revalidatePath("/", "layout");

  redirect("/connexion");
}