
export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Chargement du suivi de commande"
      className="flex flex-col gap-8"
    >
      <div className="skeleton h-4 w-40" />

      <div className="skeleton h-12 w-72 max-w-full" />

      <div className="skeleton h-6 w-64 max-w-full" />

      <div className="skeleton h-52 w-full !rounded-3xl" />

      <div className="grid items-start gap-8 !grid-cols-1 lg:!grid-cols-[1.3fr_1fr]">

        <div className="flex flex-col gap-8 rounded-3xl border bg-white p-6">

          <div className="skeleton h-8 w-64 max-w-full" />

          <div className="skeleton h-3 w-full !rounded-full" />

          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-4"
            >

              <div className="skeleton h-12 w-12 shrink-0 !rounded-full" />

              <div className="flex flex-1 flex-col gap-3">

                <div className="skeleton h-5 w-3/4" />

                <div className="skeleton h-4 w-1/2" />

                <div className="skeleton h-3 w-24" />

              </div>

            </div>
          ))}

        </div>

        <div className="flex flex-col gap-6 rounded-3xl border bg-white p-6">

          <div className="skeleton h-8 w-56 max-w-full" />

          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-4"
            >

              <div className="skeleton h-14 w-14 shrink-0" />

              <div className="flex flex-1 flex-col gap-3">

                <div className="skeleton h-5 w-3/4" />

                <div className="skeleton h-4 w-1/2" />

              </div>

            </div>
          ))}

          <div className="skeleton h-px w-full" />

          <div className="skeleton h-6 w-full" />

          <div className="skeleton h-10 w-full" />

        </div>

      </div>
    </div>
  );
}
