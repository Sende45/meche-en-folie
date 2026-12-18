// Tarifs de livraison en FCFA : valeurs d'exemple, à confirmer avec la gérante
export const DELIVERY_FEES: Record<string, number> = {
  Cocody: 1500,
  Plateau: 2000,
  Marcory: 2000,
  Treichville: 2000,
  Koumassi: 2000,
  Adjamé: 2000,
  Attécoubé: 2500,
  Yopougon: 2500,
  Abobo: 2500,
  "Port-Bouët": 2500,
  Bingerville: 2500,
  Anyama: 3000,
};

export const COMMUNES = Object.keys(DELIVERY_FEES);
