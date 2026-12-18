
export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Chargement de l'inscription"
      className="grid min-h-[850px] overflow-hidden rounded-3xl border border-[#d5dfd9] bg-white !grid-cols-1 lg:!grid-cols-[0.9fr_1.1fr]"
    >
      <div className="skeleton hidden min-h-full lg:block" />

      <div className="flex items-center justify-center p-8 md:p-12">

        <div className="flex w-full max-w-xl flex-col gap-5">

          <div className="skeleton h-16 w-16" />

          <div className="skeleton h-4 w-40" />

          <div className="skeleton h-12 w-64 max-w-full" />

          <div className="skeleton h-5 w-3/4" />

          <div className="skeleton h-8 w-56 max-w-full" />

          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col gap-3"
            >
              <div className="skeleton h-4 w-32" />

              <div className="skeleton h-12 w-full" />
            </div>
          ))}

          <div className="skeleton h-4 w-40" />

          <div className="skeleton h-px w-full" />

          <div className="skeleton h-8 w-56 max-w-full" />

          <div className="skeleton h-12 w-full" />

          <div className="skeleton h-24 w-full" />

          <div className="skeleton h-16 w-full" />

          <div className="skeleton h-12 w-full !rounded-full" />

          <div className="skeleton h-12 w-full !rounded-full" />

        </div>

      </div>
    </div>
  );
}
