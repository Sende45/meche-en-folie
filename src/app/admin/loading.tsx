
export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Chargement du tableau de bord"
      className="flex flex-col gap-8"
    >

      {/* BANNIÈRE */}
      <div className="skeleton h-52 w-full rounded-3xl!" />

      {/* INDICATEURS */}
      <div className="grid gap-4 grid-cols-1! sm:grid-cols-2! xl:grid-cols-3!">

        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col gap-4 rounded-2xl border border-[#d5dfd9] bg-white p-6"
          >

            <div className="flex justify-between">

              <div className="skeleton h-12 w-12" />

              <div className="skeleton h-5 w-5" />

            </div>

            <div className="skeleton h-4 w-32" />

            <div className="skeleton h-10 w-40 max-w-full" />

            <div className="skeleton h-4 w-24" />

          </div>
        ))}

      </div>

      {/* GRAPHIQUES */}
      <div className="grid gap-6 grid-cols-1! xl:grid-cols-[1.6fr_1fr]!">

        <div className="flex flex-col gap-6 rounded-3xl border border-[#d5dfd9] bg-white p-6">

          <div className="skeleton h-8 w-56 max-w-full" />

          <div className="skeleton h-10 w-40" />

          <div className="flex h-56 items-end gap-4">

            {[40, 65, 35, 85, 55, 100, 70].map(
              (height, index) => (
                <div
                  key={index}
                  className="skeleton flex-1"
                  style={{
                    height: `${height}%`,
                  }}
                />
              )
            )}

          </div>

        </div>

        <div className="flex flex-col gap-6 rounded-3xl border border-[#d5dfd9] bg-white p-6">

          <div className="skeleton h-8 w-56 max-w-full" />

          <div className="skeleton h-32 w-full" />

          <div className="skeleton h-6 w-full" />

          <div className="skeleton h-6 w-full" />

          <div className="skeleton mt-auto h-12 w-full rounded-full!" />

        </div>

      </div>

      {/* TABLEAU */}
      <div className="flex flex-col gap-5 rounded-3xl border border-[#d5dfd9] bg-white p-6">

        <div className="skeleton h-8 w-56 max-w-full" />

        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center justify-between gap-4"
          >

            <div className="skeleton h-6 w-28" />

            <div className="skeleton h-6 w-24" />

            <div className="skeleton h-7 w-24 rounded-full!" />

          </div>
        ))}

      </div>

      <div className="grid gap-6 grid-cols-1! xl:grid-cols-2!">

        <div className="skeleton h-72 w-full rounded-3xl!" />

        <div className="skeleton h-72 w-full rounded-3xl!" />

      </div>

    </div>
  );
}
