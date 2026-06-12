export default function AlertPanel({ data }) {

  const alerts = Object.entries(data)
    .filter(([_, node]) => node.anomaly);

  return (

    <div className="bg-secondary rounded-2xl p-6 shadow-lg border border-slate-700">

      <h2 className="text-2xl font-semibold mb-6 text-white">
        System Alerts
      </h2>

      <div className="space-y-4">

        {alerts.length === 0 && (
          <div className="text-center py-8">
            <div className="text-green-400 text-lg font-semibold mb-2">
              ✅ All Systems Normal
            </div>
            <div className="text-gray-400 text-sm">
              No active anomalies detected
            </div>
          </div>
        )}

        {alerts.map(([name, node]) => (

          <div
            key={name}
            className="alert-item"
          >

            <div className="alert-title">
              ⚠️ {name.toUpperCase()} ANOMALY
            </div>

            <div className="alert-description">
              {node.explanation}
            </div>

          </div>

        ))}

      </div>

    </div>
  );
}