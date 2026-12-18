
export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Chargement du produit"
      className="flex flex-col gap-8"
    >

      <div className="skeleton h-5 w-40" />

      {/* BANNIÈRE */}
      <div className="skeleton h-56 w-full rounded-3xl!" />

      {/* INDICATEURS */}
      <div className="grid gap-4 grid-cols-2! xl:grid-cols-4!">

        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col gap-4 rounded-2xl border border-[#d5dfd9] bg-white p-5"
          >
            <div className="skeleton h-12 w-12" />
            <div className="skeleton h-9 w-20" />
            <div className="skeleton h-4 w-28 max-w-full" />
          </div>
        ))}

      </div>

      <div className="grid items-start gap-6 grid-cols-1! xl:grid-cols-[1.5fr_1fr]!">

        {/* FORMULAIRE */}
        <div className="flex flex-col gap-6 rounded-3xl border border-[#d5dfd9] bg-white p-6">

          <div className="skeleton h-8 w-56 max-w-full" />

          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col gap-2"
            >
              <div className="skeleton h-4 w-24" />
              <div className="skeleton h-12 w-full" />
            </div>
          ))}

          <div className="skeleton h-32 w-full" />

          <div className="skeleton h-48 w-full" />

          <div className="skeleton h-12 w-full rounded-full!" />

        </div>

        {/* APERÇU */}
        <div className="flex flex-col gap-6">

          <div className="overflow-hidden rounded-3xl border border-[#d5dfd9] bg-white">

            <div className="p-5">
              <div className="skeleton h-7 w-40" />
            </div>

            <div className="skeleton aspect-square w-full rounded-none!" />

            <div className="flex flex-col gap-4 p-5">
              <div className="skeleton h-5 w-24" />
              <div className="skeleton h-8 w-48 max-w-full" />
              <div className="skeleton h-16 w-full" />
              <div className="skeleton h-8 w-32" />
            </div>

          </div>

          {/* VARIANTES */}
          <div className="flex flex-col gap-4 rounded-3xl border border-[#d5dfd9] bg-white p-5">

            <div className="skeleton h-7 w-44" />

            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="flex flex-col gap-3 rounded-xl border border-[#d5dfd9] p-4"
              >
                <div className="skeleton h-5 w-32" />
                <div className="skeleton h-4 w-20" />
                <div className="skeleton h-2 w-full" />
              </div>
            ))}

          </div>

        </div>

      </div>

    </div>
  );
}
