export default function AdminLoading() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6" aria-busy="true" aria-label="جارٍ تحميل لوحة الإدارة">
      <div className="h-9 w-64 animate-pulse rounded-lg bg-stone" />
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => <div key={index} className="h-24 animate-pulse rounded-2xl bg-white" />)}
      </div>
      <div className="mt-10 h-8 w-48 animate-pulse rounded-lg bg-stone" />
      <div className="mt-4 space-y-3">{Array.from({ length: 4 }, (_, index) => <div key={index} className="h-28 animate-pulse rounded-2xl bg-white" />)}</div>
      <span className="sr-only">جارٍ تحميل البيانات...</span>
    </main>
  );
}
