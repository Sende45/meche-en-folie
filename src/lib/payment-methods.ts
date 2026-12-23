
export const PAYMENT_METHODS = [
  "wave",
  "orange",
  "mtn",
  "moov",
  "card",
] as const;

export type PaymentMethod =
  (typeof PAYMENT_METHODS)[number];

export function getEnabledPaymentMethods(): PaymentMethod[] {
  const configured = (
    process.env.ENABLED_PAYMENT_METHODS ?? ""
  )
    .split(",")
    .map((method) => method.trim().toLowerCase());

  return PAYMENT_METHODS.filter((method) =>
    configured.includes(method)
  );
}
