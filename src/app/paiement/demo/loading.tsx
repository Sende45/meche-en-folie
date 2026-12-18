
export default function Loading() {
  return (
    <section
      role="status"
      aria-label="Chargement du paiement"
      className="flex min-h-[70vh] flex-col items-center justify-center gap-6 py-10"
    >
      <div className="skeleton h-9 w-48 !rounded-full" />

      <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-[#d5dfd9] bg-white">

        <div className="flex flex-col items-center gap-5 bg-brand p-10">

          <div className="skeleton h-20 w-20" />

          <div className="skeleton h-5 w-40" />

          <div className="skeleton h-10 w-64 max-w-full" />

        </div>

        <div className="flex flex-col gap-6 p-8">

          <div className="skeleton h-24 w-full" />

          <div className="skeleton h-40 w-full" />

          <div className="skeleton h-16 w-full" />

          <div className="skeleton h-12 w-full !rounded-full" />

          <div className="skeleton h-12 w-full !rounded-full" />

        </div>

      </div>
    </section>
  );
}
