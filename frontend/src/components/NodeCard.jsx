import StatusBadge from "./StatusBadge";
import { PARAMETERS } from "../constants/parameters";
import { motion } from "framer-motion";

export default function NodeCard({ title, node, data }) {

  const params = PARAMETERS[node];

  return (

    <motion.div

      animate={{
        boxShadow:
          data.severity === "critical"
            ? "0px 0px 25px rgba(239,68,68,0.9)"
            : data.severity === "warning"
            ? "0px 0px 20px rgba(234,179,8,0.8)"
            : "0px 0px 10px rgba(34,197,94,0.5)"
      }}

      transition={{
        duration: 0.4
      }}

      className="bg-secondary rounded-2xl p-6 shadow-lg border border-slate-700 card-hover"
    >

      {/* HEADER */}

      <div className="flex justify-between items-center mb-6">

        <div>

          <h2 className="text-2xl font-semibold text-white">
            {title}
          </h2>

          <p className="text-sm text-gray-400">
            Industrial Process Monitoring
          </p>

        </div>

        <StatusBadge severity={data.severity} />

      </div>

      {/* PARAMETERS */}

      <div className="space-y-3">

        {data.values.map((value, index) => {

          const param = params[index];

          return (

            <div
              key={index}
              className="bg-slate-800/60 p-4 rounded-xl border border-slate-700 hover:bg-slate-800 transition-colors"
            >

              <div className="flex justify-between items-center">

                <div className="flex-1">

                  <div className="font-semibold text-white text-base">
                    {param.label}
                  </div>

                  <div className="text-xs text-gray-400 mt-1">
                    {param.description}
                  </div>

                </div>

                <div className="text-right ml-4">

                  <div className="text-xl font-bold text-accent">
                    {value.toFixed(2)}
                  </div>

                  <div className="text-xs text-gray-400 font-medium">
                    {param.unit}
                  </div>

                </div>

              </div>

            </div>

          )

        })}

      </div>

      {/* SCORE */}

      <div className="mt-6 p-4 bg-slate-800/40 rounded-xl border border-slate-700">

        <div className="text-gray-400 text-sm font-medium mb-2">
          Reconstruction Error
        </div>

        <div className="text-3xl font-bold text-white">
          {data.score.toFixed(4)}
        </div>

        <div className="mt-2 text-xs text-gray-500">
          Lower values indicate normal operation
        </div>

      </div>

    </motion.div>

  );
}