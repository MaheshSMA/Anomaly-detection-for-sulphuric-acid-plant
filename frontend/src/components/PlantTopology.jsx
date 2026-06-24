export default function PlantTopology({ data }) {

  const getColor = (severity) => {

    if (severity === "critical")
      return "bg-danger";

    if (severity === "warning")
      return "bg-warning";

    return "bg-success";
  };

  return (

    <div className="bg-secondary rounded-2xl p-8 mb-8 shadow-lg border border-slate-700">

      <h2 className="text-2xl font-semibold mb-8 text-white">
        Plant Topology
      </h2>

      <div className="flex items-center justify-between">

        {/* Furnace */}

        <div className="flex flex-col items-center">

          <div className={`
            w-32 h-32 rounded-2xl shadow-lg border-2 border-white/20
            ${getColor(data.furnace.severity)}
            flex items-center justify-center
            font-bold text-white text-lg
            transition-all duration-300 hover:scale-105
          `}>
            Furnace
          </div>

          <div className="mt-3 text-center">
            <div className="text-sm font-semibold text-white">Status</div>
            <div className={`text-xs font-bold uppercase mt-1 ${
              data.furnace.severity === 'critical' ? 'text-red-400' :
              data.furnace.severity === 'warning' ? 'text-yellow-400' : 'text-green-400'
            }`}>
              {data.furnace.severity}
            </div>
          </div>

        </div>

        {/* Connection */}

        <div className="flex-1 h-3 bg-gradient-to-r from-slate-600 to-slate-500 mx-6 rounded-full shadow-inner" />

        {/* Converter */}

        <div className="flex flex-col items-center">

          <div className={`
            w-32 h-32 rounded-2xl shadow-lg border-2 border-white/20
            ${getColor(data.converter.severity)}
            flex items-center justify-center
            font-bold text-white text-lg
            transition-all duration-300 hover:scale-105
          `}>
            Converter
          </div>

          <div className="mt-3 text-center">
            <div className="text-sm font-semibold text-white">Status</div>
            <div className={`text-xs font-bold uppercase mt-1 ${
              data.converter.severity === 'critical' ? 'text-red-400' :
              data.converter.severity === 'warning' ? 'text-yellow-400' : 'text-green-400'
            }`}>
              {data.converter.severity}
            </div>
          </div>

        </div>

        {/* Connection */}

        <div className="flex-1 h-3 bg-gradient-to-r from-slate-600 to-slate-500 mx-6 rounded-full shadow-inner" />

        {/* Absorption */}

        <div className="flex flex-col items-center">

          <div className={`
            w-32 h-32 rounded-2xl shadow-lg border-2 border-white/20
            ${getColor(data.absorption.severity)}
            flex items-center justify-center
            font-bold text-white text-lg
            transition-all duration-300 hover:scale-105
          `}>
            Absorption
          </div>

          <div className="mt-3 text-center">
            <div className="text-sm font-semibold text-white">Status</div>
            <div className={`text-xs font-bold uppercase mt-1 ${
              data.absorption.severity === 'critical' ? 'text-red-400' :
              data.absorption.severity === 'warning' ? 'text-yellow-400' : 'text-green-400'
            }`}>
              {data.absorption.severity}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
