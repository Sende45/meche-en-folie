
export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Chargement du catalogue"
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

            <div className="skeleton h-3 w-24 max-w-full" />

          </div>
        ))}

      </div>

      {/* FILTRES */}
      <div className="flex flex-col gap-5 rounded-2xl border border-[#d5dfd9] bg-white p-5">

        <div className="skeleton h-6 w-48" />

        <div className="skeleton h-12 w-full" />

        <div className="grid gap-4 grid-cols-1! md:grid-cols-3!">

          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="skeleton h-12 w-full"
            />
          ))}

        </div>

        <div className="skeleton h-11 w-44 rounded-full!" />

      </div>

      {/* CATALOGUE */}
      <div className="overflow-hidden rounded-3xl border border-[#d5dfd9] bg-white">

        <div className="flex items-center justify-between gap-4 border-b border-[#d5dfd9] p-6">

          <div className="skeleton h-7 w-48" />

          <div className="skeleton h-11 w-36 rounded-full!" />

        </div>

        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 border-b border-[#e3ece7] p-5"
          >

            <div className="skeleton h-16 w-16 shrink-0" />

            <div className="flex min-w-0 flex-1 flex-col gap-3">

              <div className="skeleton h-5 w-40 max-w-full" />

              <div className="skeleton h-3 w-24 max-w-full" />

            </div>

            <div className="skeleton hidden h-6 w-24 md:block" />

            <div className="skeleton hidden h-6 w-20 md:block" />

            <div className="skeleton h-7 w-20 rounded-full!" />

            <div className="skeleton h-9 w-20" />

          </div>
        ))}

      </div>

      {/* FORMULAIRE */}
      <div className="flex flex-col gap-5 rounded-3xl border border-[#d5dfd9] bg-white p-6">

        <div className="skeleton h-8 w-56" />

        <div className="skeleton h-12 w-full" />

        <div className="skeleton h-12 w-full" />

        <div className="skeleton h-32 w-full" />

        <div className="skeleton h-12 w-full rounded-full!" />

      </div>

    </div>
  );
}
