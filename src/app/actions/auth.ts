"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSession, destroySession } from "@/lib/auth";
import { mergeCart } from "@/lib/cart";
import { COMMUNES } from "@/lib/delivery";
import { db } from "@/lib/db";

export type FormState = { error?: string };

const phone = z
  .string()
  .transform((v) => v.replace(/[\s.-]/g, "").replace(/^\+225/, ""))
  .pipe(z.string().regex(/^\d{10}$/, "Numéro à 10 chiffres (ex. 07 00 00 00 00)"));

const signupSchema = z.object({
  name: z.string().trim().min(2, "Indiquez votre nom").max(80),
  phone,
  email: z.union([z.literal(""), z.email("E-mail invalide")]),
  password: z.string().min(8, "Mot de passe : 8 caractères minimum").max(72),
  commune: z.string().refine((c) => COMMUNES.includes(c), "Choisissez votre commune"),
  landmark: z.string().trim().min(3, "Indiquez un repère").max(200),
});

// Redirige seulement vers une page du site
const safeNext = (value: FormDataEntryValue | null) => {
  const v = String(value ?? "");
  return /^\/(?![/\\])[\w\-/]*$/.test(v) ? v : "/compte";
};

// Limite simple des essais de connexion (par numéro, sur un seul serveur)
const attempts = new Map<string, { count: number; until: number }>();

export async function signup(_: FormState, form: FormData): Promise<FormState> {
  const parsed = signupSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { password, email, ...data } = parsed.data;

  if (await db.user.findUnique({ where: { phone: data.phone } })) {
    return { error: "Un compte existe déjà avec ce numéro" };
  }
  const user = await db.user.create({
    data: { ...data, email: email || null, passwordHash: await bcrypt.hash(password, 12) },
  });
  await mergeCart(user.id);
  await createSession(user.id);
  revalidatePath("/", "layout");
  redirect(safeNext(form.get("suite")));
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const parsed = phone.safeParse(String(form.get("phone") ?? ""));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const entry = attempts.get(parsed.data);
  if (entry && entry.until > Date.now() && entry.count >= 5) {
    return { error: "Trop d'essais. Réessayez dans 15 minutes." };
  }

  const user = await db.user.findUnique({ where: { phone: parsed.data } });
  const ok = user && (await bcrypt.compare(String(form.get("password") ?? ""), user.passwordHash));
  if (!ok) {
    const count = entry && entry.until > Date.now() ? entry.count + 1 : 1;
    attempts.set(parsed.data, { count, until: Date.now() + 15 * 60 * 1000 });
    return { error: "Numéro ou mot de passe incorrect" };
  }

  attempts.delete(parsed.data);
  await mergeCart(user.id);
  await createSession(user.id);
  revalidatePath("/", "layout");
  redirect(user.role === "ADMIN" ? "/admin" : safeNext(form.get("suite")));
}

export async function logout() {
  await destroySession();
  revalidatePath("/", "layout");
  redirect("/");
}
