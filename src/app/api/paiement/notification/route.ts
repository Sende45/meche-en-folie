import { verifyPayment } from "@/lib/payment";

// Adresse appelée par CinetPay quand un paiement se termine
export async function POST(request: Request) {
  const type = request.headers.get("content-type") ?? "";
  const body = type.includes("json")
    ? await request.json().catch(() => ({}))
    : Object.fromEntries(await request.formData().catch(() => new FormData()));

  const id = (body as Record<string, unknown>).merchant_transaction_id;
  if (typeof id !== "string") return new Response("Requête invalide", { status: 400 });

  try {
    await verifyPayment(id); // on revérifie auprès de CinetPay
  } catch (error) {
    console.error(error);
    return new Response("Erreur", { status: 500 });
  }
  return new Response("OK");
}
