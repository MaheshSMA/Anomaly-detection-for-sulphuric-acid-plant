export default function ParameterSelector({
  available,
  selected,
  toggle
}) {

  return (

    <div className="bg-secondary rounded-2xl p-6 shadow-lg border border-slate-700">

      <h2 className="text-2xl font-semibold mb-6 text-white">
        Trend Parameters
      </h2>

      <div className="grid grid-cols-2 gap-4">

        {available.map((param) => {

          const active = selected.some(
            (p) => p.key === param.key
          );

          return (

            <button
              key={param.key}
              onClick={() => toggle(param)}
              className={`
                param-button
                ${active ? 'param-active' : 'param-inactive'}
              `}
            >

              {param.label}

            </button>

          )

        })}

      </div>

    </div>
  );
}