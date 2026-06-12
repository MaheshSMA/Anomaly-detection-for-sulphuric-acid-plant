export default function Navbar() {

  return (

    <div className="flex items-center justify-between mb-8 p-6 bg-secondary/50 rounded-2xl border border-slate-700 backdrop-blur-sm">

      <div>
        <h1 className="text-4xl font-bold text-accent mb-1">
          Sulphuric Acid Plant
        </h1>

        <p className="text-gray-300 text-lg">
          AI-based Industrial Risk Monitoring
        </p>
      </div>

      <div className="bg-accent/20 px-6 py-3 rounded-xl border border-accent/30">
        <div className="text-accent font-semibold text-sm">
          🔴 Live Monitoring
        </div>
      </div>

    </div>
  );
}