
export default function Loading() {
  return (
    <div
      className="flex flex-col gap-8"
      role="status"
      aria-label="Chargement de la commande"
    >
      <div className="skeleton h-5 w-48" />

      <div className="skeleton h-12 w-72 max-w-full" />

      <div className="skeleton h-20 w-full !rounded-2xl" />

      <div className="grid gap-8 !grid-cols-1 lg:!grid-cols-[1.4fr_1fr]">

        <div className="flex flex-col gap-6 rounded-3xl border bg-white p-6">

          <div className="skeleton h-8 w-64 max-w-full" />

          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col gap-3"
            >
              <div className="skeleton h-4 w-32" />

              <div className="skeleton h-12 w-full" />
            </div>
          ))}

          <div className="skeleton h-32 w-full" />

          <div className="skeleton h-20 w-full" />

          <div className="skeleton h-12 w-full !rounded-full" />

        </div>

        <div className="flex flex-col gap-6 rounded-3xl border bg-white p-6">

          <div className="skeleton h-8 w-48" />

          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="flex gap-4">

              <div className="skeleton h-24 w-20 shrink-0" />

              <div className="flex flex-1 flex-col gap-3">
                <div className="skeleton h-5 w-3/4" />
                <div className="skeleton h-4 w-1/2" />
                <div className="skeleton h-6 w-28" />
              </div>

            </div>
          ))}

          <div className="skeleton h-8 w-full" />

        </div>
      </div>
    </div>
  );
}
