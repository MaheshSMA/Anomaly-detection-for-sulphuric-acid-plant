export function AppShell({ children }) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.18),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(34,197,94,0.14),_transparent_24%),linear-gradient(135deg,_#020617_0%,_#0f172a_45%,_#111827_100%)] text-white">
      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-10">
        <header className="relative mb-8 overflow-hidden rounded-[28px] border border-white/10 bg-slate-950/45 p-6 shadow-[0_30px_80px_rgba(2,6,23,0.55)] backdrop-blur-xl">
          <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(56,189,248,0.14),transparent_35%,rgba(34,197,94,0.10))]" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-200">
                <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(103,232,249,0.85)]" />
                Digital Plant Monitor
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Sulphuric Acid Plant Intelligence Center
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                Real-time anomaly detection, process trend tracking, and operator controls for furnace, converter, and absorption units.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:w-[520px]">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-xs uppercase tracking-[0.18em] text-slate-400">Coverage</div>
                <div className="mt-2 text-2xl font-semibold text-white">3 Nodes</div>
                <div className="mt-1 text-sm text-slate-400">Furnace to absorption</div>
              </div>
              <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4">
                <div className="text-xs uppercase tracking-[0.18em] text-emerald-200">Monitoring</div>
                <div className="mt-2 text-2xl font-semibold text-white">Live</div>
                <div className="mt-1 text-sm text-emerald-100/80">Streaming process health</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-xs uppercase tracking-[0.18em] text-slate-400">Modes</div>
                <div className="mt-2 text-2xl font-semibold text-white">Normal / Drift / Spike</div>
                <div className="mt-1 text-sm text-slate-400">Operator-ready controls</div>
              </div>
            </div>
          </div>
        </header>

        <main>{children}</main>
      </div>
    </div>
  );
}

export default AppShell;
