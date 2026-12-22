export default function MCPConnectPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0b061d] px-6 text-white">
      <div className="w-full max-w-xl rounded-3xl border border-white/10 bg-white/[.06] p-8 text-center shadow-2xl sm:p-12">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-fuchsia-500 to-sky-400 text-3xl font-black">A</div>
        <p className="mt-7 text-xs font-black tracking-[.22em] text-violet-300">ADVORA MCP</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Connect ADVORA MCP</h1>
        <p className="mt-4 text-sm leading-7 text-white/70">The ADVORA MCP connection service is currently being built. This page will guide you through connecting Claude and ChatGPT to your ADVORA workspace once the service is ready.</p>
        <span className="mt-7 inline-flex rounded-full border border-violet-300/30 bg-violet-400/10 px-4 py-2 text-xs font-bold text-violet-200">Coming soon</span>
        <a href="/" className="mt-8 inline-flex rounded-full border border-white/25 px-6 py-3 text-sm font-bold hover:bg-white/10">Back to ADVORA</a>
      </div>
    </main>
  );
}
