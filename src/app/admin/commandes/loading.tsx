
export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Chargement des commandes"
      className="flex flex-col gap-8"
    >

      {/* BANNIÈRE */}
      <div className="skeleton h-48 w-full rounded-3xl!" />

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

      {/* RECHERCHE */}
      <div className="flex flex-col gap-5 rounded-2xl border border-[#d5dfd9] bg-white p-5">

        <div className="skeleton h-12 w-full" />

        <div className="flex flex-wrap gap-2">

          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="skeleton h-10 w-24 rounded-full!"
            />
          ))}

        </div>

      </div>

      <div className="skeleton h-8 w-48" />

      {/* COMMANDES */}
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="flex flex-wrap items-center gap-4 rounded-3xl border border-[#d5dfd9] bg-white p-6"
        >

          <div className="skeleton h-14 w-14 shrink-0" />

          <div className="flex min-w-0 flex-1 flex-col gap-3">

            <div className="skeleton h-6 w-36 max-w-full" />

            <div className="skeleton h-4 w-28 max-w-full" />

            <div className="skeleton h-3 w-40 max-w-full" />

          </div>

          <div className="flex flex-col items-end gap-3">

            <div className="skeleton h-7 w-24 rounded-full!" />

            <div className="skeleton h-6 w-28" />

          </div>

        </div>
      ))}

    </div>
  );
}
