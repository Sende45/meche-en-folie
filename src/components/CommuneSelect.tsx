import { COMMUNES } from "@/lib/delivery";

export function CommuneSelect({ defaultValue = "" }: { defaultValue?: string }) {
  return (
    <label>
      Commune
      <select name="commune" defaultValue={defaultValue} required>
        <option value="" disabled>Choisir…</option>
        {COMMUNES.map((c) => <option key={c}>{c}</option>)}
      </select>
    </label>
  );
}
