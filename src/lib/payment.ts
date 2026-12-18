import { db } from "./db";

// Tout le paiement est ici : pour changer d'agrégateur, seul ce fichier change.

const appUrl = () => process.env.APP_URL ?? "http://localhost:3000";

export const isDemo = () =>
  process.env.PAYMENT_MODE === "demo" && new URL(appUrl()).hostname === "localhost";

function cinetpayBase() {
  return process.env.CINETPAY_API_KEY?.startsWith("sk_live_")
    ? "https://api.cinetpay.co"
    : "https://api.cinetpay.net"; // bac à sable
}

async function cinetpayToken() {
  const res = await fetch(`${cinetpayBase()}/v1/oauth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: process.env.CINETPAY_API_KEY,
      api_password: process.env.CINETPAY_API_PASSWORD,
    }),
    cache: "no-store",
  });
  const data = await res.json().catch(() => null);
  if (!data?.access_token) throw new Error(`CinetPay : connexion refusée (${res.status})`);
  return data.access_token as string;
}

/** Crée un paiement et retourne l'adresse vers laquelle envoyer la cliente. */
export async function startPayment(orderId: string): Promise<string> {
  const order = await db.order.findUniqueOrThrow({ where: { id: orderId }, include: { user: true } });
  const transactionId = `MF${order.number}T${Date.now().toString(36)}`;
  const demo = isDemo();

  await db.payment.create({
    data: { orderId, transactionId, amount: order.total, provider: demo ? "demo" : "cinetpay" },
  });

  if (demo) return `/paiement/demo?transaction=${transactionId}`;

  const [firstName, ...rest] = order.user.name.split(" ");
  const tracking = `${appUrl()}/suivi/${order.trackingToken}`;
  const res = await fetch(`${cinetpayBase()}/v1/payment`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${await cinetpayToken()}` },
    body: JSON.stringify({
      currency: "XOF",
      merchant_transaction_id: transactionId,
      amount: order.total,
      lang: "fr",
      designation: `Commande ${order.number}`,
      client_first_name: firstName,
      client_last_name: rest.join(" ") || firstName,
      client_email: order.user.email || "client@example.com",
      client_phone_number: `+225${order.user.phone}`,
      success_url: tracking,
      failed_url: tracking,
      notify_url: `${appUrl()}/api/paiement/notification`,
      channel: "PUSH",
      direct_pay: false,
    }),
    cache: "no-store",
  });
  const data = await res.json().catch(() => null);
  const url = data?.payment_url;
  if (!url) {
    console.error("CinetPay init", res.status, data);
    throw new Error("Le paiement n'a pas pu démarrer");
  }
  return url;
}

/** Marque la commande payée. Peut être appelée plusieurs fois sans effet double. */
export async function markPaid(transactionId: string) {
  await db.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({
      where: { transactionId },
      include: { order: { include: { items: true } } },
    });
    if (!payment || payment.confirmedAt) return;

    await tx.payment.update({ where: { id: payment.id }, data: { confirmedAt: new Date() } });

    const changed = await tx.order.updateMany({
      where: { id: payment.orderId, status: "PENDING" },
      data: { status: "PAID" },
    });
    // Commande déjà payée ou annulée : le paiement reste enregistré (à rembourser)
    if (changed.count === 0) return;

    await tx.orderEvent.create({ data: { orderId: payment.orderId, status: "PAID" } });
    for (const item of payment.order.items) {
      if (!item.variantId) continue;
      await tx.variant.updateMany({
        where: { id: item.variantId },
        data: { stock: { decrement: item.quantity } },
      });
      await tx.cartItem.deleteMany({ where: { userId: payment.order.userId, variantId: item.variantId } });
    }
  });
}

/** Interroge CinetPay : on ne fait jamais confiance au contenu de la notification. */
export async function verifyPayment(transactionId: string) {
  const payment = await db.payment.findUnique({ where: { transactionId } });
  if (!payment || payment.confirmedAt || payment.provider !== "cinetpay") return;

  const res = await fetch(`${cinetpayBase()}/v1/payment/${encodeURIComponent(transactionId)}`, {
    headers: { Authorization: `Bearer ${await cinetpayToken()}` },
    cache: "no-store",
  });
  const data = await res.json().catch(() => null);
  if (data?.status === "SUCCESS") await markPaid(transactionId);
}
