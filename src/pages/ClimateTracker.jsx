import React, { useState, useEffect } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer,
} from "recharts";

const STORAGE_KEY = "climate_history";
const MAX_HISTORY = 30;

const METRICS = [
  { key: "temp", label: "Temperature", unit: "°C", min: 15, max: 40, optimal: [20, 28], color: "#ef4444" },
  { key: "humidity", label: "Humidity", unit: "%", min: 20, max: 100, optimal: [50, 70], color: "#3b82f6" },
  { key: "co2", label: "CO₂", unit: "ppm", min: 300, max: 1500, optimal: [700, 1000], color: "#8b5cf6" },
  { key: "light", label: "Light", unit: "%", min: 0, max: 100, optimal: [60, 90], color: "#f59e0b" },
];

function normalize(value, min, max) {
  return Math.round(((value - min) / (max - min)) * 100);
}

function statusColor(value, optimal, min, max) {
  const [lo, hi] = optimal;
  if (value >= lo && value <= hi) return "text-green-600 bg-green-100";
  if (value < lo ? (lo - value) / (lo - min) < 0.3 : (value - hi) / (max - hi) < 0.3)
    return "text-yellow-700 bg-yellow-100";
  return "text-red-700 bg-red-100";
}

function statusLabel(value, optimal) {
  const [lo, hi] = optimal;
  if (value >= lo && value <= hi) return "Optimal";
  if (value < lo) return "Too Low";
  return "Too High";
}

export default function ClimateTracker() {
  const defaults = { temp: 26, humidity: 65, co2: 700, light: 70 };
  const [readings, setReadings] = useState(defaults);
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  function saveReading() {
    const entry = {
      ...readings,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      tempN: normalize(readings.temp, 15, 40),
      humidityN: normalize(readings.humidity, 20, 100),
      co2N: normalize(readings.co2, 300, 1500),
      lightN: normalize(readings.light, 0, 100),
    };
    setHistory((prev) => [...prev.slice(-(MAX_HISTORY - 1)), entry]);
  }

  function clearHistory() {
    setHistory([]);
  }

  const chartData = history.map((h) => ({
    time: h.time,
    Temp: h.tempN,
    Humidity: h.humidityN,
    "CO₂": h.co2N,
    Light: h.lightN,
  }));

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-lg mx-auto px-4 py-6 pb-24">
        <div className="rounded-xl p-5 mb-6 text-white text-center shadow-lg" style={{ backgroundColor: "#0D2118" }}>
          <h1 className="text-2xl font-bold">🌡️ Climate Tracker</h1>
          <p className="text-sm mt-1" style={{ color: "#C9A84C" }}>Monitor your growing environment</p>
        </div>

        {/* Sliders */}
        <div className="bg-white rounded-xl shadow p-4 mb-4">
          <h2 className="text-base font-bold text-gray-800 mb-3">Current Readings</h2>
          {METRICS.map((m) => (
            <div key={m.key} className="mb-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-semibold text-gray-700">{m.label}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-gray-900">
                    {readings[m.key]}{m.unit}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${statusColor(readings[m.key], m.optimal, m.min, m.max)}`}>
                    {statusLabel(readings[m.key], m.optimal)}
                  </span>
                </div>
              </div>
              <input
                type="range"
                min={m.min}
                max={m.max}
                step={m.key === "co2" ? 10 : 1}
                value={readings[m.key]}
                onChange={(e) => setReadings((prev) => ({ ...prev, [m.key]: Number(e.target.value) }))}
                className="w-full h-2 rounded-full appearance-none cursor-pointer"
                style={{ accentColor: m.color }}
              />
              <div className="flex justify-between text-xs text-gray-400 mt-0.5">
                <span>{m.min}{m.unit}</span>
                <span className="text-green-600">Optimal: {m.optimal[0]}–{m.optimal[1]}{m.unit}</span>
                <span>{m.max}{m.unit}</span>
              </div>
            </div>
          ))}
          <button
            onClick={saveReading}
            className="w-full py-3 rounded-lg text-white font-bold text-sm shadow"
            style={{ backgroundColor: "#0D2118" }}
          >
            📥 Record This Reading
          </button>
        </div>

        {/* Chart */}
        <div className="bg-white rounded-xl shadow p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-gray-800">History (normalized %)</h2>
            {history.length > 0 && (
              <button onClick={clearHistory} className="text-xs text-red-500 underline">Clear</button>
            )}
          </div>
          {history.length === 0 ? (
            <div className="text-center py-10 text-gray-400 text-sm">
              <p className="text-3xl mb-2">📈</p>
              <p>Record a reading to start tracking.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} unit="%" />
                <Tooltip
                  formatter={(val, name) => [`${val}%`, name]}
                  contentStyle={{ fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                {METRICS.map((m) => (
                  <Line
                    key={m.key}
                    type="monotone"
                    dataKey={m.key === "co2" ? "CO₂" : m.label.split(" ")[0]}
                    stroke={m.color}
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Summary cards */}
        {history.length > 0 && (
          <div className="bg-white rounded-xl shadow p-4 mb-4">
            <h2 className="text-base font-bold text-gray-800 mb-3">Last Recorded</h2>
            <div className="grid grid-cols-2 gap-2">
              {METRICS.map((m) => {
                const last = history[history.length - 1];
                return (
                  <div key={m.key} className="bg-gray-50 rounded-lg p-2 text-center">
                    <p className="text-xs text-gray-500">{m.label}</p>
                    <p className="text-xl font-bold" style={{ color: m.color }}>
                      {last[m.key]}{m.unit}
                    </p>
                    <p className={`text-xs px-2 py-0.5 rounded-full font-semibold inline-block mt-1 ${statusColor(last[m.key], m.optimal, m.min, m.max)}`}>
                      {statusLabel(last[m.key], m.optimal)}
                    </p>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-gray-400 text-center mt-2">{history.length} reading{history.length !== 1 ? "s" : ""} recorded</p>
          </div>
        )}
      </div>
    </div>
  );
}
