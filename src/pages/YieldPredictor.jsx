import React, { useState } from "react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  Radar, ResponsiveContainer, Tooltip,
} from "recharts";

const CROPS = [
  { id: "tomato", name: "Tomato", base: 8 },
  { id: "pepper", name: "Pepper", base: 4 },
  { id: "cucumber", name: "Cucumber", base: 6 },
  { id: "lettuce", name: "Lettuce", base: 3 },
  { id: "spinach", name: "Spinach", base: 2.5 },
  { id: "basil", name: "Basil", base: 1.5 },
];

const STAGES = [
  { id: "germination", label: "Germination", factor: 0 },
  { id: "seedling", label: "Seedling", factor: 0.05 },
  { id: "vegetative", label: "Vegetative", factor: 0.2 },
  { id: "flowering", label: "Flowering", factor: 0.5 },
  { id: "fruiting", label: "Fruiting", factor: 0.85 },
  { id: "harvest", label: "Harvest", factor: 1.0 },
];

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function computeScores(temp, humidity, co2, light) {
  const tempScore = temp >= 20 && temp <= 28
    ? 100 : temp < 20
    ? clamp(100 - (20 - temp) * 8, 0, 100)
    : clamp(100 - (temp - 28) * 8, 0, 100);

  const humScore = humidity >= 50 && humidity <= 70
    ? 100 : clamp(100 - Math.abs(humidity - 60) * 2, 0, 100);

  const co2Score = co2 >= 700 && co2 <= 1000
    ? 100 : co2 < 700
    ? clamp(100 - (700 - co2) / 4, 0, 100)
    : clamp(100 - (co2 - 1000) / 5, 0, 100);

  const lightScore = clamp(light, 0, 100);

  return { tempScore, humScore, co2Score, lightScore };
}

export default function YieldPredictor() {
  const [cropId, setCropId] = useState("tomato");
  const [area, setArea] = useState(10);
  const [stageId, setStageId] = useState("fruiting");
  const [temp, setTemp] = useState(26);
  const [humidity, setHumidity] = useState(65);
  const [co2, setCo2] = useState(700);
  const [light, setLight] = useState(75);
  const [result, setResult] = useState(null);

  function calculate() {
    const crop = CROPS.find((c) => c.id === cropId);
    const stage = STAGES.find((s) => s.id === stageId);
    const { tempScore, humScore, co2Score, lightScore } = computeScores(temp, humidity, co2, light);
    const climateFactor = (tempScore * 0.35 + humScore * 0.25 + co2Score * 0.2 + lightScore * 0.2) / 100;
    const yieldKg = crop.base * area * stage.factor * climateFactor;
    const stageScore = stage.factor * 100;
    setResult({ yieldKg, tempScore, humScore, co2Score, lightScore, stageScore, climateFactor, crop, stage });
  }

  const radarData = result
    ? [
        { metric: "Temperature", score: Math.round(result.tempScore) },
        { metric: "Humidity", score: Math.round(result.humScore) },
        { metric: "CO₂", score: Math.round(result.co2Score) },
        { metric: "Light", score: Math.round(result.lightScore) },
        { metric: "Stage", score: Math.round(result.stageScore) },
        { metric: "Area", score: Math.min(100, Math.round((area / 50) * 100)) },
      ]
    : [];

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-lg mx-auto px-4 py-6 pb-24">
        <div className="rounded-xl p-5 mb-6 text-white text-center shadow-lg" style={{ backgroundColor: "#0D2118" }}>
          <h1 className="text-2xl font-bold">📊 Yield Predictor</h1>
          <p className="text-sm mt-1" style={{ color: "#C9A84C" }}>Estimate your harvest before you plant</p>
        </div>

        {/* Inputs */}
        <div className="bg-white rounded-xl shadow p-4 mb-4">
          <h2 className="text-base font-bold text-gray-800 mb-3">Crop & Conditions</h2>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Crop</label>
              <select value={cropId} onChange={(e) => setCropId(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-2 text-sm bg-white">
                {CROPS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Growth Stage</label>
              <select value={stageId} onChange={(e) => setStageId(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-2 text-sm bg-white">
                {STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>
          </div>

          <div className="mb-3">
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Plot Area: <span className="font-bold text-gray-800">{area} m²</span>
            </label>
            <input type="range" min={1} max={500} value={area}
              onChange={(e) => setArea(Number(e.target.value))}
              className="w-full" style={{ accentColor: "#0D2118" }} />
            <div className="flex justify-between text-xs text-gray-400"><span>1 m²</span><span>500 m²</span></div>
          </div>

          {[
            { label: "Temperature", value: temp, set: setTemp, min: 15, max: 40, unit: "°C", color: "#ef4444" },
            { label: "Humidity", value: humidity, set: setHumidity, min: 20, max: 100, unit: "%", color: "#3b82f6" },
            { label: "CO₂ Level", value: co2, set: setCo2, min: 300, max: 1500, unit: "ppm", step: 10, color: "#8b5cf6" },
            { label: "Light Intensity", value: light, set: setLight, min: 0, max: 100, unit: "%", color: "#f59e0b" },
          ].map((m) => (
            <div key={m.label} className="mb-3">
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                {m.label}: <span className="font-bold text-gray-800">{m.value}{m.unit}</span>
              </label>
              <input type="range" min={m.min} max={m.max} step={m.step || 1} value={m.value}
                onChange={(e) => m.set(Number(e.target.value))}
                className="w-full" style={{ accentColor: m.color }} />
            </div>
          ))}

          <button
            onClick={calculate}
            className="w-full py-3 rounded-lg text-white font-bold text-sm shadow mt-1"
            style={{ backgroundColor: "#0D2118" }}
          >
            📊 Calculate Yield
          </button>
        </div>

        {/* Results */}
        {result && (
          <>
            <div className="rounded-xl p-5 mb-4 text-white text-center shadow-lg" style={{ backgroundColor: "#0D2118" }}>
              <p className="text-sm font-semibold" style={{ color: "#C9A84C" }}>Estimated Yield</p>
              <p className="text-5xl font-bold mt-1">
                {result.yieldKg < 1 ? result.yieldKg.toFixed(2) : result.yieldKg.toFixed(1)}
                <span className="text-2xl ml-1">kg</span>
              </p>
              <p className="text-sm text-green-300 mt-1">
                {result.crop.name} · {area} m² · {result.stage.label} stage
              </p>
              <div className="mt-3 pt-3 border-t border-green-900 grid grid-cols-2 gap-2 text-sm">
                <div>
                  <p className="text-green-400 text-xs">Climate Factor</p>
                  <p className="font-bold">{(result.climateFactor * 100).toFixed(0)}%</p>
                </div>
                <div>
                  <p className="text-green-400 text-xs">Base Yield</p>
                  <p className="font-bold">{result.crop.base} kg/m²</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow p-4 mb-4">
              <h2 className="text-base font-bold text-gray-800 mb-1">Score Breakdown</h2>
              <p className="text-xs text-gray-500 mb-3">How each factor contributes to your yield potential</p>
              <ResponsiveContainer width="100%" height={250}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: "#4b5563" }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar
                    name="Score"
                    dataKey="score"
                    stroke="#C9A84C"
                    fill="#C9A84C"
                    fillOpacity={0.3}
                    strokeWidth={2}
                  />
                  <Tooltip formatter={(v) => [`${v}%`, "Score"]} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl shadow p-4">
              <h2 className="text-base font-bold text-gray-800 mb-3">Factor Scores</h2>
              {[
                { label: "Temperature", score: result.tempScore, color: "#ef4444" },
                { label: "Humidity", score: result.humScore, color: "#3b82f6" },
                { label: "CO₂", score: result.co2Score, color: "#8b5cf6" },
                { label: "Light", score: result.lightScore, color: "#f59e0b" },
                { label: "Growth Stage", score: result.stageScore, color: "#10b981" },
              ].map((f) => (
                <div key={f.label} className="mb-2">
                  <div className="flex justify-between text-xs mb-0.5">
                    <span className="font-semibold text-gray-700">{f.label}</span>
                    <span className="font-bold text-gray-800">{Math.round(f.score)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="h-2 rounded-full transition-all" style={{ width: `${f.score}%`, backgroundColor: f.color }} />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
