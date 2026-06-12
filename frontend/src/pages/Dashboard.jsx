import { useEffect, useState } from "react";

import API from "../services/api";

import Navbar from "../components/Navbar";
import NodeCard from "../components/NodeCard";
import ControlPanel from "../components/ControlPanel";
import AlertPanel from "../components/AlertPanel";
import TrendChart from "../components/TrendChart";
import MultiTrendChart from "../components/MultiTrendChart";
import ParameterSelector from "../components/ParameterSelector";
import PlantTopology from "../components/PlantTopology";
import { CHART_PARAMETERS } from "../constants/chartParams";

export default function Dashboard() {

  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);
  const [selectedNode, setSelectedNode] = useState("furnace");
  const [selectedParams, setSelectedParams] = useState([]);

    const availableParams = [

    {
        key: "furnace_temp",
        label: "Furnace Temp",
        color: "#ef4444"
    },

    {
        key: "furnace_pressure",
        label: "Furnace Pressure",
        color: "#3b82f6"
    },

    {
        key: "converter_temp",
        label: "Converter Temp",
        color: "#eab308"
    },

    {
        key: "absorption_temp",
        label: "Absorption Temp",
        color: "#22c55e"
    }

    ];

    const toggleParam = (param) => {

  const exists = selectedParams.some(
    (p) => p.key === param.key
  );

  if (exists) {

    setSelectedParams(
      selectedParams.filter(
        (p) => p.key !== param.key
      )
    );

  } else {

    setSelectedParams([
      ...selectedParams,
      param
    ]);

  }
};

  useEffect(() => {

    const interval = setInterval(() => {

      API.get("/data")
        .then((res) => {

          setData(res.data);

          // 🔥 UPDATE CHART HISTORY
          setHistory(prev => [

            ...prev.slice(-20),

        {
        time: new Date().toLocaleTimeString(),

        // Furnace
        furnace_sulphur: res.data.furnace.values[0],
        furnace_temp: res.data.furnace.values[1],
        furnace_pressure: res.data.furnace.values[2],

        // Converter
        converter_so2_temp: res.data.converter.values[0],
        converter_so2_pressure: res.data.converter.values[1],
        converter_o2_temp: res.data.converter.values[2],
        converter_o2_pressure: res.data.converter.values[3],

        // Absorption
        abs_h2o_vol: res.data.absorption.values[0],
        abs_h2o_temp: res.data.absorption.values[1],
        abs_h2o_pressure: res.data.absorption.values[2],

        abs_so3_temp: res.data.absorption.values[3],
        abs_so3_pressure: res.data.absorption.values[4],

        abs_h2so4_vol: res.data.absorption.values[5],
        abs_h2so4_temp: res.data.absorption.values[6],
        abs_h2so4_pressure: res.data.absorption.values[7]
        }

          ]);

        });

    }, 1000);

    return () => clearInterval(interval);

  }, []);

  useEffect(() => {

  setSelectedParams(
    CHART_PARAMETERS[selectedNode].slice(0, 2)
  );

}, [selectedNode]);

  if (!data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary via-slate-900 to-primary p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-accent mx-auto mb-4"></div>
          <div className="text-xl text-white font-semibold">Loading Dashboard...</div>
          <div className="text-gray-400 mt-2">Connecting to industrial monitoring system</div>
        </div>
      </div>
    );
  }

  return (

    <div className="min-h-screen bg-gradient-to-br from-primary via-slate-900 to-primary p-8">

      <Navbar />

      <PlantTopology data={data} />

      {/* TOP GRID */}

      <div className="grid grid-cols-3 gap-6 mb-8">

        <NodeCard
          title="Furnace"
          node="furnace"
          data={data.furnace}
        />

        <NodeCard
          title="Converter"
          node="converter"
          data={data.converter}
        />

        <NodeCard
          title="Absorption"
          node="absorption"
          data={data.absorption}
        />

      </div>

      <div className="flex gap-4 mt-8 mb-6">

  {["furnace", "converter", "absorption"].map((node) => (

    <button
      key={node}

      onClick={() => setSelectedNode(node)}

      className={`
        px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex-1
        border-2

        ${selectedNode === node
          ? "bg-accent text-black border-accent shadow-lg scale-105"
          : "bg-secondary text-white border-slate-600 hover:bg-slate-600 hover:border-slate-500"
        }
      `}
    >

      {node.toUpperCase()}

    </button>

  ))}

</div>

      {/* CHART */}

        <div className="grid grid-cols-3 gap-6 mb-8">

        <div className="col-span-2">

            <MultiTrendChart
            history={history}
            selectedParams={selectedParams}
            />

        </div>

        <ParameterSelector
        available={CHART_PARAMETERS[selectedNode]}
        selected={selectedParams}
        toggle={toggleParam}
        />

        </div>

      {/* LOWER GRID */}

      <div className="grid grid-cols-2 gap-6">

        <ControlPanel />

        <AlertPanel data={data} />

      </div>

    </div>
  );
}