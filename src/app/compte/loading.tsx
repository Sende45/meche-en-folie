
export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Chargement de votre espace personnel"
      className="flex flex-col gap-8"
    >
      <div className="skeleton h-5 w-40" />

      {/* BANNIÈRE */}
      <div className="flex flex-wrap items-center gap-6 rounded-3xl bg-brand p-8">

        <div className="skeleton h-24 w-24 rounded-full!" />

        <div className="flex min-w-0 flex-1 flex-col gap-4">

          <div className="skeleton h-4 w-40 max-w-full" />

          <div className="skeleton h-10 w-72 max-w-full" />

          <div className="skeleton h-5 w-56 max-w-full" />

        </div>
      </div>

      {/* STATISTIQUES */}
      <div className="grid gap-4 grid-cols-2! lg:grid-cols-4!">

        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col gap-4 rounded-2xl border border-[#d5dfd9] bg-white p-5"
          >
            <div className="skeleton h-12 w-12" />

            <div className="skeleton h-9 w-16" />

            <div className="skeleton h-4 w-24" />

          </div>
        ))}

      </div>

      {/* CONTENU */}
      <div className="grid items-start gap-8 grid-cols-1! lg:grid-cols-[300px_minmax(0,1fr)]!">

        {/* PROFIL */}
        <div className="flex flex-col gap-6 rounded-3xl border border-[#d5dfd9] bg-white p-6">

          <div className="skeleton h-8 w-36" />

          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col gap-3"
            >
              <div className="skeleton h-4 w-24" />

              <div className="skeleton h-6 w-40 max-w-full" />

            </div>
          ))}

        </div>

        {/* COMMANDES */}
        <div className="flex flex-col gap-6">

          <div className="skeleton h-8 w-48" />

          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col gap-5 rounded-3xl border border-[#d5dfd9] bg-white p-6"
            >
              <div className="flex justify-between gap-4">

                <div className="skeleton h-6 w-32" />

                <div className="skeleton h-6 w-24" />

              </div>

              <div className="skeleton h-4 w-48" />

              <div className="skeleton h-20 w-full" />

              <div className="skeleton h-px w-full" />

              <div className="skeleton h-8 w-40" />

              <div className="skeleton h-12 w-full rounded-full!" />

            </div>
          ))}

        </div>

      </div>
    </div>
  );
}
