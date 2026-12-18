import { OrderStatus } from "@/generated/prisma/enums";

export const fcfa = (n: number) => `${n.toLocaleString("fr-FR")} FCFA`;

export const orderRef = (n: number) => `MF-${String(n).padStart(4, "0")}`;

export const dateFr = (d: Date) =>
  d.toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Abidjan" });

export const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "En attente de paiement",
  PAID: "Paiement confirmé",
  PREPARING: "En préparation",
  SHIPPING: "En cours de livraison",
  DELIVERED: "Livrée",
  CANCELLED: "Annulée",
};

// Étapes autorisées depuis chaque statut
export const NEXT_STATUS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CANCELLED"],
  PAID: ["PREPARING", "CANCELLED"],
  PREPARING: ["SHIPPING", "CANCELLED"],
  SHIPPING: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};
