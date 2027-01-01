import React from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export default function SensorCharts({ history, simState, demoState }) {
  const isChartHighlighted =
    demoState?.active && (demoState.stage === 3 || demoState.stage === 8 || demoState.stage === 9);

  return (
    <div
      className={`rounded-2xl border bg-white p-5 shadow-sm transition-all ${
        isChartHighlighted ? 'border-amber-400 ring-2 ring-amber-400/30' : 'border-stone-200'
      }`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-stone-900">
            Real-Time Sensor &amp; Reservoir Telemetry
          </h3>
          <p className="text-xs text-stone-500">
            Live simulation trends: Soil Moisture (%), Water Tank (%), Temperature (°C), Humidity (%)
          </p>
        </div>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-forest-800">
          1s Simulation Tick
        </span>
      </div>

      {/* Live Current Values Strip */}
      {simState && (
        <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl border border-stone-100 bg-[#faf8f4] p-2.5 font-mono text-xs tabular-nums sm:grid-cols-4">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-600" />
            <span className="text-stone-600">Moisture:</span>
            <strong className="text-stone-900">{simState.soilMoisture.toFixed(1)}%</strong>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
            <span className="text-stone-600">Tank:</span>
            <strong className="text-stone-900">{simState.tankLevel.toFixed(1)}%</strong>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            <span className="text-stone-600">Temp:</span>
            <strong className="text-stone-900">{simState.temperature.toFixed(1)}°C</strong>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
            <span className="text-stone-600">Humidity:</span>
            <strong className="text-stone-900">{simState.humidity.toFixed(1)}%</strong>
          </div>
        </div>
      )}

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={history} margin={{ top: 8, right: 16, left: -4, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 11, fill: '#78716c' }}
              minTickGap={24}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 11, fill: '#78716c' }}
              label={{
                value: '% / °C',
                angle: -90,
                position: 'insideLeft',
                style: { fontSize: 11, fill: '#78716c' },
              }}
            />
            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #e7e5e4',
                fontSize: '12px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <Line
              type="monotone"
              dataKey="soilMoisture"
              name="Soil Moisture (%)"
              stroke="#0284c7"
              strokeWidth={2.5}
              dot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="tankLevel"
              name="Water Tank (%)"
              stroke="#4f46e5"
              strokeWidth={2.2}
              dot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="temperature"
              name="Temperature (°C)"
              stroke="#f59e0b"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="humidity"
              name="Air Humidity (%)"
              stroke="#10b981"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
