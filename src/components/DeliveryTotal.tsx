"use client";

import { useState } from "react";
import { COMMUNES, DELIVERY_FEES } from "@/lib/delivery";
import { fcfa } from "@/lib/format";

export function DeliveryTotal({ subtotal, commune }: { subtotal: number; commune: string }) {
  const [selected, setSelected] = useState(COMMUNES.includes(commune) ? commune : COMMUNES[0]);
  const fee = DELIVERY_FEES[selected];

  return (
    <>
      <label>
        Commune
        <select name="commune" value={selected} onChange={(e) => setSelected(e.target.value)}>
          {COMMUNES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <div className="card">
        <div className="row"><span>Sous-total</span><span>{fcfa(subtotal)}</span></div>
        <div className="row"><span>Livraison</span><span>{fcfa(fee)}</span></div>
        <div className="row"><strong>Total à payer</strong><strong>{fcfa(subtotal + fee)}</strong></div>
      </div>
    </>
  );
}
