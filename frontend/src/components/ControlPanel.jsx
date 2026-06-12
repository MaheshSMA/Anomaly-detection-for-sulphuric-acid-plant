import API from "../services/api";

export default function ControlPanel() {

  const inject = async (node, mode) => {
    await API.post(`/inject/${node}/${mode}`);
  };

  return (

    <div className="bg-secondary rounded-2xl p-6 shadow-lg border border-slate-700">

      <h2 className="text-2xl font-semibold mb-6 text-white">
        Control Panel
      </h2>

      <div className="space-y-6">

        {/* Furnace */}

        <div className="control-section">

          <div className="font-semibold text-white mb-3">
            Furnace Controls
          </div>

          <div className="flex gap-3">

            <button
              onClick={() => inject("furnace", "drift")}
              className="control-button control-drift"
            >
              Drift
            </button>

            <button
              onClick={() => inject("furnace", "spike")}
              className="control-button control-spike"
            >
              Spike
            </button>

            <button
              onClick={() => inject("furnace", "normal")}
              className="control-button control-reset"
            >
              Reset
            </button>

          </div>

        </div>

        {/* Converter */}

        <div className="control-section">

          <div className="font-semibold text-white mb-3">
            Converter Controls
          </div>

          <div className="flex gap-3">

            <button
              onClick={() => inject("converter", "drift")}
              className="control-button control-drift"
            >
              Drift
            </button>

            <button
              onClick={() => inject("converter", "spike")}
              className="control-button control-spike"
            >
              Spike
            </button>

            <button
              onClick={() => inject("converter", "normal")}
              className="control-button control-reset"
            >
              Reset
            </button>

          </div>

        </div>

        {/* Absorption */}

        <div className="control-section">

          <div className="font-semibold text-white mb-3">
            Absorption Controls
          </div>

          <div className="flex gap-3">

            <button
              onClick={() => inject("absorption", "drift")}
              className="control-button control-drift"
            >
              Drift
            </button>

            <button
              onClick={() => inject("absorption", "spike")}
              className="control-button control-spike"
            >
              Spike
            </button>

            <button
              onClick={() => inject("absorption", "normal")}
              className="control-button control-reset"
            >
              Reset
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}