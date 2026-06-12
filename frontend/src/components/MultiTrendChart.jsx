import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";

export default function MultiTrendChart({
  history,
  selectedParams
}) {

  return (

    <div className="chart-container">

      <div className="flex justify-between items-center mb-6">

        <h2 className="text-2xl font-semibold text-white">
          Live Process Trends
        </h2>

        <div className="flex items-center gap-2 text-sm text-green-400 bg-green-900/20 px-3 py-1 rounded-full">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          Real-time Monitoring
        </div>

      </div>

      <ResponsiveContainer width="100%" height={400}>

        <LineChart data={history} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>

          <XAxis
            dataKey="time"
            stroke="#94a3b8"
            fontSize={12}
            tickLine={false}
          />
          <YAxis
            stroke="#94a3b8"
            fontSize={12}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #475569',
              borderRadius: '8px',
              color: 'white'
            }}
          />
          <Legend />

          {selectedParams.map((param) => (

            <Line
              key={param.key}
              type="monotone"
              dataKey={param.key}
              stroke={param.color}
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 4, stroke: param.color, strokeWidth: 2, fill: '#1e293b' }}
            />

          ))}

        </LineChart>

      </ResponsiveContainer>

    </div>
  );
}