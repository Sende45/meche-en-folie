
import { CreditCard, Smartphone } from "lucide-react";

const METHODS = [
  {
    id: "wave",
    name: "Wave",
    shortName: "wave",
    background: "#00ADEE",
    color: "#ffffff",
  },
  {
    id: "orange",
    name: "Orange Money",
    shortName: "Orange",
    background: "#FF7900",
    color: "#ffffff",
  },
  {
    id: "mtn",
    name: "MTN MoMo",
    shortName: "MTN",
    background: "#FFCC00",
    color: "#111111",
  },
  {
    id: "moov",
    name: "Moov Money",
    shortName: "Moov",
    background: "#0069B4",
    color: "#ffffff",
  },
  {
    id: "card",
    name: "Carte bancaire",
    shortName: "VISA / MC",
    background: "#12402f",
    color: "#ffffff",
  },
] as const;

type Props = {
  dark?: boolean;
  showTitle?: boolean;
  enabledMethods?: readonly string[];
};

export function PaymentMethods({
  dark = false,
  showTitle = true,
  enabledMethods = [],
}: Props) {
  const methods = METHODS.filter((method) =>
    enabledMethods.includes(method.id)
  );

  return (
    <div className="flex w-full flex-col gap-3">

      {showTitle && (
        <p
          className={`text-xs font-semibold uppercase tracking-wider ${
            dark ? "text-white/80" : "text-[#52615a]"
          }`}
        >
          Moyens de paiement
        </p>
      )}

      {methods.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">

          {methods.map((method) => (
            <div
              key={method.id}
              title={method.name}
              aria-label={method.name}
              className="flex min-h-10 min-w-16 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[10px] font-bold"
              style={{
                backgroundColor: method.background,
                color: method.color,
              }}
            >
              {method.id === "card" ? (
                <CreditCard size={16} />
              ) : (
                <Smartphone size={14} />
              )}

              {method.shortName}
            </div>
          ))}

        </div>
      ) : (
        <p
          className={`text-xs ${
            dark ? "text-white/75" : "text-[#52615a]"
          }`}
        >
          Les options de paiement seront présentées
          lors de la commande.
        </p>
      )}

    </div>
  );
}
