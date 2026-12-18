"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { addToCart, getCart, setQuantity } from "@/lib/cart";
import { db } from "@/lib/db";
import { COMMUNES, DELIVERY_FEES } from "@/lib/delivery";
import { isDemo, markPaid, startPayment } from "@/lib/payment";
import type { FormState } from "./auth";

export async function addItem(form: FormData) {
  await addToCart(String(form.get("variantId")));
  revalidatePath("/", "layout");
  redirect("/panier");
}

export async function updateItem(form: FormData) {
  await setQuantity(String(form.get("variantId")), Number(form.get("quantity")));
  revalidatePath("/", "layout");
}

const orderSchema = z.object({
  recipient: z.string().trim().min(2, "Nom du destinataire requis").max(80),
  phone: z.string().trim().min(8, "Téléphone requis").max(20),
  commune: z.string().refine((c: string) => COMMUNES.includes(c), "Choisissez la commune"),
  landmark: z.string().trim().min(3, "Indiquez un repère").max(200),
});

export async function placeOrder(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser("/commande");
  const parsed = orderSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  // Les prix sont toujours relus en base, jamais reçus du navigateur
  const { items, subtotal } = await getCart();
  if (items.length === 0) return { error: "Votre panier est vide" };
  const short = items.find((i) => i.quantity > i.variant.stock);
  if (short) return { error: `Stock insuffisant : ${short.variant.product.name}` };

  const deliveryFee = DELIVERY_FEES[parsed.data.commune];
  const order = await db.order.create({
    data: {
      ...parsed.data,
      userId: user.id,
      trackingToken: randomBytes(24).toString("base64url"),
      deliveryFee,
      total: subtotal + deliveryFee,
      items: {
        create: items.map((i) => ({
          variantId: i.variant.id,
          name: i.variant.product.name,
          label: i.variant.label,
          price: i.variant.price,
          quantity: i.quantity,
        })),
      },
      events: { create: { status: "PENDING" } },
    },
  });

  let url: string;
  try {
    url = await startPayment(order.id);
  } catch (error) {
    console.error(error);
    return { error: "Paiement indisponible pour le moment. Retrouvez la commande dans « Compte »." };
  }
  redirect(url);
}

export async function retryPayment(form: FormData) {
  const user = await requireUser();
  const order = await db.order.findFirst({
    where: { id: String(form.get("orderId")), userId: user.id, status: "PENDING" },
  });
  if (!order) redirect("/compte");
  redirect(await startPayment(order.id));
}

export async function confirmDemoPayment(form: FormData) {
  if (!isDemo()) throw new Error("Mode démo désactivé");
  const user = await requireUser();
  const payment = await db.payment.findFirst({
    where: { transactionId: String(form.get("transaction")), provider: "demo", order: { userId: user.id } },
    include: { order: true },
  });
  if (!payment) redirect("/compte");
  await markPaid(payment.transactionId);
  revalidatePath("/", "layout");
  redirect(`/suivi/${payment.order.trackingToken}`);
}

export async function addReview(form: FormData) {
  const user = await requireUser();
  const data = z
    .object({
      orderId: z.string(),
      rating: z.coerce.number().int().min(1).max(5),
      comment: z.string().trim().min(5).max(500),
    })
    .parse(Object.fromEntries(form));

  const order = await db.order.findFirst({
    where: { id: data.orderId, userId: user.id, status: "DELIVERED", review: null },
  });
  if (order) await db.review.create({ data: { ...data, userId: user.id } });
  revalidatePath("/compte");
}