
import { db } from "./db";

// ======================================================
// CONFIGURATION DU PAIEMENT
// ======================================================

const appUrl = () =>
  (process.env.APP_URL ?? "http://localhost:3000")
    .trim()
    .replace(/\/+$/, "");

export const isDemo = () =>
  process.env.PAYMENT_MODE === "demo" &&
  new URL(appUrl()).hostname === "localhost";

function cinetpayBase() {
  const apiKey =
    process.env.CINETPAY_API_KEY?.trim();

  return apiKey?.startsWith("sk_live_")
    ? "https://api.cinetpay.co"
    : "https://api.cinetpay.net";
}

// ======================================================
// FORMATAGE DU NUMÉRO DE TÉLÉPHONE
// ======================================================

function formatPhone(phone: string) {
  const cleaned = phone.replace(/\D/g, "");

  if (/^225\d{10}$/.test(cleaned)) {
    return `+${cleaned}`;
  }

  if (/^00225\d{10}$/.test(cleaned)) {
    return `+${cleaned.slice(2)}`;
  }

  if (/^\d{10}$/.test(cleaned)) {
    return `+225${cleaned}`;
  }

  throw new Error(
    "Numéro de téléphone ivoirien invalide"
  );
}

// ======================================================
// AUTHENTIFICATION CINETPAY
// ======================================================

async function cinetpayToken(): Promise<string> {
  const apiKey =
    process.env.CINETPAY_API_KEY?.trim();

  const apiPassword =
    process.env.CINETPAY_API_PASSWORD?.trim();

  if (!apiKey || !apiPassword) {
    throw new Error(
      "CinetPay : identifiants API manquants"
    );
  }

  const res = await fetch(
    `${cinetpayBase()}/v1/oauth/login`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },

      body: JSON.stringify({
        api_key: apiKey,
        api_password: apiPassword,
      }),

      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    }
  );

  const data = await res.json().catch(() => null);

  if (
    !res.ok ||
    typeof data?.access_token !== "string" ||
    !data.access_token
  ) {
    console.error("CinetPay — Authentification", {
      status: res.status,
      environment: cinetpayBase(),
      hasApiKey: Boolean(apiKey),
      hasApiPassword: Boolean(apiPassword),
    });

    throw new Error(
      `CinetPay : connexion refusée (${res.status})`
    );
  }

  return data.access_token;
}

// ======================================================
// CRÉATION DU PAIEMENT
// ======================================================

export async function startPayment(
  orderId: string
): Promise<string> {
  const order = await db.order.findUniqueOrThrow({
    where: { id: orderId },
    include: { user: true },
  });

  if (order.status !== "PENDING") {
    throw new Error(
      "Cette commande ne peut plus être payée."
    );
  }

  if (
    !Number.isFinite(order.total) ||
    order.total <= 0
  ) {
    throw new Error(
      "Le montant de la commande est invalide."
    );
  }

  const transactionId =
    `MF${order.number}T${Date.now().toString(36)}`;

  const demo = isDemo();

  // MODE DÉMONSTRATION

  if (demo) {
    await db.payment.create({
      data: {
        orderId,
        transactionId,
        amount: order.total,
        provider: "demo",
      },
    });

    return `/paiement/demo?transaction=${encodeURIComponent(
      transactionId
    )}`;
  }

  // PAIEMENT RÉEL VIA CINETPAY

  const [firstName, ...rest] =
    order.user.name.trim().split(/\s+/);

  const phone = formatPhone(order.user.phone);

  const tracking =
    `${appUrl()}/suivi/${order.trackingToken}`;

  // Authentification avant la création du paiement local

  const accessToken = await cinetpayToken();

  await db.payment.create({
    data: {
      orderId,
      transactionId,
      amount: order.total,
      provider: "cinetpay",
    },
  });

  const res = await fetch(
    `${cinetpayBase()}/v1/payment`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },

      body: JSON.stringify({
        currency: "XOF",

        merchant_transaction_id: transactionId,

        amount: order.total,

        lang: "fr",

        designation: `Commande ${order.number}`,

        client_first_name: firstName,

        client_last_name:
          rest.join(" ") || firstName,

        client_email:
          order.user.email || "client@example.com",

        client_phone_number: phone,

        success_url: tracking,

        failed_url: tracking,

        notify_url:
          `${appUrl()}/api/paiement/notification`,

        channel: "PUSH",

        direct_pay: false,
      }),

      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    }
  );

  const data = await res.json().catch(() => null);

  const url = data?.payment_url;

  if (
    !res.ok ||
    typeof url !== "string" ||
    !url
  ) {
    console.error("CinetPay — Création du paiement", {
      status: res.status,
      transactionId,
    });

    throw new Error(
      "Le paiement n'a pas pu démarrer."
    );
  }

  // Vérification de l'adresse de redirection

  const paymentUrl = new URL(url);

  if (paymentUrl.protocol !== "https:") {
    throw new Error(
      "Adresse de paiement non sécurisée."
    );
  }

  return paymentUrl.toString();
}

// ======================================================
// CONFIRMATION DU PAIEMENT
// ======================================================

export async function markPaid(
  transactionId: string
) {
  await db.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({
      where: { transactionId },

      include: {
        order: {
          include: { items: true },
        },
      },
    });

    if (!payment || payment.confirmedAt) {
      return;
    }

    // Empêche la confirmation multiple
    // d'une même transaction.

    const confirmed = await tx.payment.updateMany({
      where: {
        id: payment.id,
        confirmedAt: null,
      },

      data: {
        confirmedAt: new Date(),
      },
    });

    if (confirmed.count === 0) {
      return;
    }

    // Mise à jour de la commande

    const changed = await tx.order.updateMany({
      where: {
        id: payment.orderId,
        status: "PENDING",
      },

      data: {
        status: "PAID",
      },
    });

    // Paiement supplémentaire ou commande annulée :
    // nécessite une vérification et éventuellement
    // un remboursement.

    if (changed.count === 0) {
      console.warn(
        "Paiement reçu pour une commande non PENDING",
        { transactionId }
      );

      return;
    }

    // Historique de la commande

    await tx.orderEvent.create({
      data: {
        orderId: payment.orderId,
        status: "PAID",
      },
    });

    // Mise à jour du stock

    for (const item of payment.order.items) {
      if (!item.variantId) continue;

      const updated = await tx.variant.updateMany({
        where: {
          id: item.variantId,
          stock: {
            gte: item.quantity,
          },
        },

        data: {
          stock: {
            decrement: item.quantity,
          },
        },
      });

      if (updated.count === 0) {
        throw new Error(
          "Paiement reçu : stock insuffisant. " +
          "Une intervention est nécessaire."
        );
      }

      // Suppression des articles achetés du panier

      await tx.cartItem.deleteMany({
        where: {
          userId: payment.order.userId,
          variantId: item.variantId,
        },
      });
    }
  });
}

// ======================================================
// VÉRIFICATION DU PAIEMENT CINETPAY
// ======================================================

export async function verifyPayment(
  transactionId: string
) {
  const payment = await db.payment.findUnique({
    where: { transactionId },
  });

  if (
    !payment ||
    payment.confirmedAt ||
    payment.provider !== "cinetpay"
  ) {
    return;
  }

  const accessToken = await cinetpayToken();

  const res = await fetch(
    `${cinetpayBase()}/v1/payment/${encodeURIComponent(
      transactionId
    )}`,
    {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },

      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    }
  );

  const data = await res.json().catch(() => null);

  if (!res.ok || !data) {
    console.error("CinetPay — Vérification", {
      status: res.status,
      transactionId,
    });

    throw new Error(
      "Impossible de vérifier le paiement."
    );
  }

  if (data.status !== "SUCCESS") {
    return;
  }

  // Ne jamais confirmer un paiement dont le montant,
  // la devise ou la référence ne correspondent pas.

  if (
    Number(data.amount) !== Number(payment.amount) ||
    data.currency !== "XOF" ||
    data.merchant_transaction_id !== transactionId
  ) {
    console.error(
      "CinetPay — Informations de paiement incohérentes",
      { transactionId }
    );

    throw new Error(
      "Les informations du paiement ne correspondent pas."
    );
  }

  await markPaid(transactionId);
}
