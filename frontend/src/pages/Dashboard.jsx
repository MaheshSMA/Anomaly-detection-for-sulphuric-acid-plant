import { useEffect, useState } from "react";

import API from "../services/api";

import NodeCard from "../components/NodeCard";
import ControlPanel from "../components/ControlPanel";
import AlertPanel from "../components/AlertPanel";
import MultiTrendChart from "../components/MultiTrendChart";
import ParameterSelector from "../components/ParameterSelector";
import PlantTopology from "../components/PlantTopology";
import { CHART_PARAMETERS } from "../constants/chartParams";

const NODE_NAMES = ["furnace", "converter", "absorption"];

const SUMMARY_COPY = {
  normal: {
    label: "Stable",
    tone: "text-emerald-300",
    chip: "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
  },
  warning: {
    label: "Needs Attention",
    tone: "text-amber-300",
    chip: "border-amber-400/20 bg-amber-400/10 text-amber-200",
  },
  critical: {
    label: "High Risk",
    tone: "text-rose-300",
    chip: "border-rose-400/20 bg-rose-400/10 text-rose-200",
  },
};

function buildSummary(data) {
  const severities = NODE_NAMES.map((node) => data[node].severity);
  const criticalCount = severities.filter((value) => value === "critical").length;
  const warningCount = severities.filter((value) => value === "warning").length;
  const anomalyCount = criticalCount + warningCount;

  if (criticalCount > 0) {
    return {
      severity: "critical",
      title: "Critical process conditions detected",
      description: "Immediate operator review is recommended for one or more plant sections.",
      anomalyCount,
    };
  }

  if (warningCount > 0) {
    return {
      severity: "warning",
      title: "Early anomaly signals are active",
      description: "The plant is still running, but process drift is emerging in monitored units.",
      anomalyCount,
    };
  }

  return {
    severity: "normal",
    title: "Plant operating within expected envelope",
    description: "All monitored nodes are currently running in their normal range.",
    anomalyCount: 0,
  };
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);
  const [selectedNode, setSelectedNode] = useState("furnace");
  const [selectedParams, setSelectedParams] = useState([]);

  useEffect(() => {
    const interval = setInterval(() => {
      API.get("/data").then((res) => {
        setData(res.data);

        setHistory((prev) => [
          ...prev.slice(-20),
          {
            time: new Date().toLocaleTimeString(),
            furnace_sulphur: res.data.furnace.values[0],
            furnace_temp: res.data.furnace.values[1],
            furnace_pressure: res.data.furnace.values[2],
            converter_so2_temp: res.data.converter.values[0],
            converter_so2_pressure: res.data.converter.values[1],
            converter_o2_temp: res.data.converter.values[2],
            converter_o2_pressure: res.data.converter.values[3],
            abs_h2o_vol: res.data.absorption.values[0],
            abs_h2o_temp: res.data.absorption.values[1],
            abs_h2o_pressure: res.data.absorption.values[2],
            abs_so3_temp: res.data.absorption.values[3],
            abs_so3_pressure: res.data.absorption.values[4],
            abs_h2so4_vol: res.data.absorption.values[5],
            abs_h2so4_temp: res.data.absorption.values[6],
            abs_h2so4_pressure: res.data.absorption.values[7],
          },
        ]);
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setSelectedParams(CHART_PARAMETERS[selectedNode].slice(0, 2));
  }, [selectedNode]);

  const toggleParam = (param) => {
    const exists = selectedParams.some((entry) => entry.key === param.key);

    if (exists) {
      setSelectedParams(selectedParams.filter((entry) => entry.key !== param.key));
      return;
    }

    setSelectedParams([...selectedParams, param]);
  };

  if (!data) {
    return (
      <div className="rounded-[28px] border border-white/10 bg-slate-950/45 p-10 text-center shadow-[0_25px_60px_rgba(2,6,23,0.45)] backdrop-blur-xl">
        <div className="mx-auto mb-4 h-16 w-16 animate-spin rounded-full border-b-2 border-cyan-300" />
        <div className="text-xl font-semibold text-white">Loading dashboard</div>
        <div className="mt-2 text-slate-400">Connecting to industrial monitoring services</div>
      </div>
    );
  }

  const summary = buildSummary(data);
  const summaryTheme = SUMMARY_COPY[summary.severity];
  const maxScore = Math.max(...NODE_NAMES.map((node) => data[node].score));

  return (
    <div className="space-y-8">
      <section className="grid gap-4 lg:grid-cols-[1.4fr_0.9fr]">
        <div className="rounded-[28px] border border-white/10 bg-slate-950/45 p-6 shadow-[0_25px_60px_rgba(2,6,23,0.45)] backdrop-blur-xl">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${summaryTheme.chip}`}>
                {summaryTheme.label}
              </div>
              <h2 className="mt-4 text-2xl font-semibold text-white sm:text-3xl">{summary.title}</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">{summary.description}</p>
            </div>

            <div className="grid min-w-[220px] grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-xs uppercase tracking-[0.18em] text-slate-400">Active Nodes</div>
                <div className="mt-2 text-3xl font-semibold text-white">3</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-xs uppercase tracking-[0.18em] text-slate-400">Anomalies</div>
                <div className={`mt-2 text-3xl font-semibold ${summaryTheme.tone}`}>{summary.anomalyCount}</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-xs uppercase tracking-[0.18em] text-slate-400">Focused Node</div>
                <div className="mt-2 text-lg font-semibold uppercase text-white">{selectedNode}</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-xs uppercase tracking-[0.18em] text-slate-400">Peak Error</div>
                <div className="mt-2 text-2xl font-semibold text-white">{maxScore.toFixed(3)}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-[28px] border border-white/10 bg-slate-950/45 p-6 shadow-[0_25px_60px_rgba(2,6,23,0.45)] backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-slate-400">Node Focus</div>
              <h3 className="mt-2 text-xl font-semibold text-white">Switch analysis lens</h3>
            </div>
            <div className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-200">
              Live refresh
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {NODE_NAMES.map((node) => {
              const isActive = selectedNode === node;
              return (
                <button
                  key={node}
                  onClick={() => setSelectedNode(node)}
                  className={`rounded-2xl border px-4 py-4 text-left transition-all duration-200 ${
                    isActive
                      ? "border-cyan-300/40 bg-cyan-300/15 shadow-[0_12px_30px_rgba(56,189,248,0.15)]"
                      : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
                  }`}
                >
                  <div className="text-xs uppercase tracking-[0.18em] text-slate-400">Unit</div>
                  <div className="mt-2 text-lg font-semibold uppercase text-white">{node}</div>
                  <div className={`mt-2 text-sm ${SUMMARY_COPY[data[node].severity].tone}`}>{data[node].severity}</div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <PlantTopology data={data} />

      <section className="grid gap-6 xl:grid-cols-3">
        <NodeCard title="Furnace" node="furnace" data={data.furnace} />
        <NodeCard title="Converter" node="converter" data={data.converter} />
        <NodeCard title="Absorption" node="absorption" data={data.absorption} />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.7fr_0.8fr]">
        <MultiTrendChart history={history} selectedParams={selectedParams} />
        <ParameterSelector
          available={CHART_PARAMETERS[selectedNode]}
          selected={selectedParams}
          toggle={toggleParam}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <ControlPanel />
        <AlertPanel data={data} />
      </section>
    </div>
  );
}
