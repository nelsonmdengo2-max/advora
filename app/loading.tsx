export default function Loading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F8FD] text-[#0B1526]">
      <div className="flex flex-col items-center">
        <span className="h-12 w-12 animate-spin rounded-full border-[3px] border-indigo-100 border-t-[#65A30D]" />
        <p className="mt-5 text-sm font-extrabold tracking-wide">ADVORA</p>
        <p className="mt-1 text-xs font-medium text-slate-500">Inapakia… / Loading…</p>
      </div>
    </main>
  );
}
