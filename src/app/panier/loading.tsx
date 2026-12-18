
export default function Loading() {
  return (
    <div
      className="flex flex-col gap-8"
      role="status"
      aria-label="Chargement du panier"
    >
      <div className="skeleton h-5 w-48" />

      <div className="skeleton h-12 w-64" />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.6fr_1fr]">

        <div className="flex flex-col gap-4">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="flex gap-5 rounded-2xl border bg-white p-6"
            >
              <div className="skeleton h-40 w-28 shrink-0" />

              <div className="flex flex-1 flex-col gap-4">
                <div className="skeleton h-6 w-3/4" />
                <div className="skeleton h-4 w-1/2" />
                <div className="skeleton h-7 w-28" />
                <div className="skeleton h-10 w-32 !rounded-full" />
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-6 rounded-3xl border bg-white p-8">
          <div className="skeleton h-8 w-48" />
          <div className="skeleton h-5 w-full" />
          <div className="skeleton h-5 w-full" />
          <div className="skeleton h-10 w-full" />
          <div className="skeleton h-12 w-full !rounded-full" />
        </div>

      </div>
    </div>
  );
}
