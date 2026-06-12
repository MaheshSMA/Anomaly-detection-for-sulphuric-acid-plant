import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

export default function TrendChart({ history }) {

  return (

    <div className="bg-secondary rounded-2xl p-5">

      <h2 className="text-2xl font-semibold mb-5">
        Live Trends
      </h2>

      <ResponsiveContainer width="100%" height={300}>

        <LineChart data={history}>

          <XAxis dataKey="time" />
          <YAxis />
          <Tooltip />

          <Line type="monotone" dataKey="temp" />
          <Line type="monotone" dataKey="pressure" />

        </LineChart>

      </ResponsiveContainer>

    </div>
  );
}