import {
  MapPin,
  Phone,
  Clock,
  Navigation,
  MessageCircle,
} from "lucide-react";

type Props = {
  store: {
    name: string;
    address: string;
    phone: string;
    image: string;
    hours?: string;
    mapsUrl: string;
  };
};

export function StoreCard({ store }: Props) {
  const phone = store.phone.replace(/\D/g, "");

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#d5dfd9] bg-white shadow-sm">
      <div className="aspect-[16/10] overflow-hidden bg-[#e3ece7]">
        <div
          role="img"
          aria-label={`Boutique ${store.name}`}
          className="h-full w-full bg-cover bg-center transition-transform duration-700 motion-safe:group-hover:scale-105"
          style={{
            backgroundImage: `url("${store.image}")`,
          }}
        />
      </div>

      <div className="flex flex-1 flex-col gap-6 p-6 md:p-8">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#9a7945]">
          Mèches en Folie
        </span>

        <h2>{store.name}</h2>

        <div className="flex items-center gap-3">
          <MapPin
            size={21}
            className="shrink-0 text-brand"
          />

          <span className="text-sm">
            {store.address}
          </span>
        </div>

        <a
          href={`tel:+225${phone}`}
          className="flex items-center gap-3 text-sm"
        >
          <Phone size={21} />
          {store.phone}
        </a>

        <div className="flex items-center gap-3">
          <Clock size={21} className="shrink-0" />

          <span className="text-sm text-[#52615a]">
            {store.hours ||
              "Contactez la boutique pour les horaires."}
          </span>
        </div>

        <div className="mt-auto flex flex-wrap gap-3">
          <a
            href={store.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn"
          >
            <Navigation size={18} />
            Itinéraire
          </a>

          <a
            href={`https://wa.me/225${phone}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn light"
          >
            <MessageCircle size={18} />
            WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}