import React, { useState, useEffect } from "react";

const STORAGE_KEY = "crop_guide_state";

const CROPS = [
  {
    id: "tomato", name: "Tomato", emoji: "🍅",
    stages: [
      { name: "Germination", emoji: "🌰", days: "5–10 days", tip: "Keep soil moist at 25–30°C. Use seedling tray. Avoid direct sun." },
      { name: "Seedling", emoji: "🌱", days: "10–25 days", tip: "Thin to one plant per cell. Begin light feeding with diluted NPK." },
      { name: "Vegetative", emoji: "🌿", days: "25–45 days", tip: "Stake plants at 30cm. Apply NPK 15-15-15. Ensure 6+ hrs sun daily." },
      { name: "Flowering", emoji: "🌸", days: "45–60 days", tip: "Reduce nitrogen. Add calcium and potassium. Avoid overhead watering." },
      { name: "Fruiting", emoji: "🍈", days: "60–80 days", tip: "Monitor for early blight. Maintain even moisture to prevent blossom end rot." },
      { name: "Harvest", emoji: "🍅", days: "80–90 days", tip: "Harvest when 80% red. Store at 13–18°C. Do not refrigerate." },
    ],
  },
  {
    id: "pepper", name: "Pepper", emoji: "🌶️",
    stages: [
      { name: "Germination", emoji: "🌰", days: "7–14 days", tip: "Needs 28–32°C for best germination. Use heat mat if available." },
      { name: "Seedling", emoji: "🌱", days: "14–30 days", tip: "Transplant when 3 true leaves appear. Harden off for 5 days before field." },
      { name: "Vegetative", emoji: "🌿", days: "30–55 days", tip: "Apply balanced fertilizer. Mulch base to retain moisture and cool roots." },
      { name: "Flowering", emoji: "🌸", days: "55–70 days", tip: "Hand-pollinate if indoors. Add potassium to boost fruit set." },
      { name: "Fruiting", emoji: "🟢", days: "70–90 days", tip: "Consistent watering critical. Irregular watering causes blossom drop." },
      { name: "Harvest", emoji: "🌶️", days: "90–120 days", tip: "Green peppers: harvest any time after sizing. Red: wait for full colour change." },
    ],
  },
  {
    id: "cucumber", name: "Cucumber", emoji: "🥒",
    stages: [
      { name: "Germination", emoji: "🌰", days: "3–7 days", tip: "Sow direct or in biodegradable pots — cucumbers dislike root disturbance." },
      { name: "Seedling", emoji: "🌱", days: "7–14 days", tip: "Thin to 45cm spacing. Begin trellis installation." },
      { name: "Vegetative", emoji: "🌿", days: "14–28 days", tip: "Train vines up trellis weekly. High nitrogen feed. Keep soil moist." },
      { name: "Flowering", emoji: "🌸", days: "28–38 days", tip: "Identify and retain female flowers (have tiny cucumber behind petal). Hand pollinate if needed." },
      { name: "Fruiting", emoji: "🥒", days: "38–55 days", tip: "Harvest frequently to encourage more fruit. Do not let cucumbers over-ripen on vine." },
      { name: "Harvest", emoji: "✂️", days: "55–65 days", tip: "Cut with scissors — do not pull. Refrigerate harvested fruit within 2 hours." },
    ],
  },
  {
    id: "lettuce", name: "Lettuce", emoji: "🥬",
    stages: [
      { name: "Germination", emoji: "🌰", days: "2–5 days", tip: "Needs light to germinate — do not cover seeds. Surface-sow and mist." },
      { name: "Seedling", emoji: "🌱", days: "5–14 days", tip: "Thin aggressively to 25cm. Lettuce bolts quickly if crowded or stressed by heat." },
      { name: "Vegetative", emoji: "🌿", days: "14–25 days", tip: "Apply shade netting (50%). Water in the morning only. High nitrogen feed." },
      { name: "Flowering", emoji: "⚠️", days: "25–35 days", tip: "If flower stalk appears, harvest immediately — plant is bolting and will turn bitter." },
      { name: "Fruiting", emoji: "🚫", days: "N/A", tip: "Lettuce is a leaf crop. Bolting means end of harvest. Resow fresh seed." },
      { name: "Harvest", emoji: "🥬", days: "30–50 days", tip: "Cut outer leaves first for continuous harvest, or cut entire head at base." },
    ],
  },
  {
    id: "spinach", name: "Spinach", emoji: "🍃",
    stages: [
      { name: "Germination", emoji: "🌰", days: "5–9 days", tip: "Soak seeds 12hr before sowing. Keep at 15–20°C. Germination poor above 25°C." },
      { name: "Seedling", emoji: "🌱", days: "9–18 days", tip: "Thin to 15cm. Spinach tolerates light frost but bolts in heat — act early." },
      { name: "Vegetative", emoji: "🌿", days: "18–30 days", tip: "Apply high-nitrogen feed (compost tea or urea solution). Partial shade beneficial." },
      { name: "Flowering", emoji: "⚠️", days: "30–40 days", tip: "Bolting starts. Harvest all outer leaves urgently. Heat triggers premature bolting." },
      { name: "Fruiting", emoji: "🚫", days: "N/A", tip: "Spinach going to seed — flavour becomes bitter. Uproot and resow." },
      { name: "Harvest", emoji: "🍃", days: "30–45 days", tip: "Harvest outer leaves from the bottom. Leave growing tip for succession harvest over 3–4 weeks." },
    ],
  },
  {
    id: "basil", name: "Basil", emoji: "🌿",
    stages: [
      { name: "Germination", emoji: "🌰", days: "5–10 days", tip: "Needs warmth (25–30°C). Direct sow or start indoors. Light helps germination." },
      { name: "Seedling", emoji: "🌱", days: "10–20 days", tip: "Transplant when 10cm tall. Space 20cm apart. Pinch tip to encourage bushiness." },
      { name: "Vegetative", emoji: "🌿", days: "20–35 days", tip: "Pinch out any flower buds to keep leaf production high. Apply light nitrogen." },
      { name: "Flowering", emoji: "🌸", days: "35–50 days", tip: "Remove flower buds as soon as they form. Once plants flower, leaf quality drops sharply." },
      { name: "Fruiting", emoji: "🌱", days: "50–65 days", tip: "Allow a few plants to seed if you want to collect seed for next season." },
      { name: "Harvest", emoji: "✂️", days: "35–60 days", tip: "Cut stems just above a leaf pair. Never remove more than 1/3 of plant at once." },
    ],
  },
];

function loadState() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
  catch { return {}; }
}

export default function CropGuide() {
  const [activeCrop, setActiveCrop] = useState("tomato");
  const [stageMap, setStageMap] = useState(loadState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stageMap));
  }, [stageMap]);

  const crop = CROPS.find((c) => c.id === activeCrop);
  const currentStageIdx = stageMap[activeCrop] ?? 0;
  const stage = crop.stages[currentStageIdx];
  const isLastStage = currentStageIdx >= crop.stages.length - 1;

  function advance() {
    if (!isLastStage) {
      setStageMap((prev) => ({ ...prev, [activeCrop]: currentStageIdx + 1 }));
    }
  }

  function reset() {
    setStageMap((prev) => ({ ...prev, [activeCrop]: 0 }));
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-lg mx-auto px-4 py-6 pb-24">
        <div className="rounded-xl p-5 mb-6 text-white text-center shadow-lg" style={{ backgroundColor: "#0D2118" }}>
          <h1 className="text-2xl font-bold">🌿 Crop Growth Guide</h1>
          <p className="text-sm mt-1" style={{ color: "#C9A84C" }}>Track each crop through all 6 growth stages</p>
        </div>

        {/* Crop tabs */}
        <div className="bg-white rounded-xl shadow p-2 mb-4">
          <div className="grid grid-cols-3 gap-1">
            {CROPS.map((c) => {
              const stageIdx = stageMap[c.id] ?? 0;
              const pct = Math.round((stageIdx / (c.stages.length - 1)) * 100);
              return (
                <button
                  key={c.id}
                  onClick={() => setActiveCrop(c.id)}
                  className="rounded-lg p-2 text-center text-xs font-semibold transition-all"
                  style={
                    activeCrop === c.id
                      ? { backgroundColor: "#0D2118", color: "#C9A84C" }
                      : { backgroundColor: "#f9fafb", color: "#374151" }
                  }
                >
                  <div className="text-xl mb-0.5">{c.emoji}</div>
                  <div>{c.name}</div>
                  <div className="text-xs mt-1 opacity-70">{pct}%</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Stage progress */}
        <div className="bg-white rounded-xl shadow p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-gray-800">{crop.name} — Stage Progress</h2>
            <button onClick={reset} className="text-xs text-gray-400 underline">Reset</button>
          </div>
          <div className="flex gap-1 mb-4">
            {crop.stages.map((s, i) => (
              <div key={s.name} className="flex-1 flex flex-col items-center">
                <div
                  className="w-full h-2 rounded-full mb-1"
                  style={{
                    backgroundColor:
                      i < currentStageIdx ? "#C9A84C" : i === currentStageIdx ? "#0D2118" : "#e5e7eb",
                  }}
                />
                <span className="text-xs" style={{ color: i === currentStageIdx ? "#0D2118" : "#9ca3af" }}>
                  {s.emoji}
                </span>
              </div>
            ))}
          </div>

          {/* Current stage card */}
          <div className="rounded-xl p-4 text-white mb-3" style={{ backgroundColor: "#0D2118" }}>
            <div className="flex items-center gap-3">
              <span className="text-4xl">{stage.emoji}</span>
              <div>
                <p className="text-xs font-semibold" style={{ color: "#C9A84C" }}>
                  Stage {currentStageIdx + 1} of {crop.stages.length}
                </p>
                <p className="text-lg font-bold">{stage.name}</p>
                <p className="text-xs text-green-300">{stage.days}</p>
              </div>
            </div>
            <p className="mt-3 text-sm text-gray-200 leading-relaxed">{stage.tip}</p>
          </div>

          {/* All stages list */}
          <div className="space-y-1 mb-4">
            {crop.stages.map((s, i) => (
              <div
                key={s.name}
                className="flex items-center gap-3 p-2 rounded-lg text-sm"
                style={{
                  backgroundColor: i === currentStageIdx ? "#f0fdf4" : "transparent",
                  fontWeight: i === currentStageIdx ? "600" : "400",
                  color: i < currentStageIdx ? "#9ca3af" : "#1f2937",
                }}
              >
                <span>{s.emoji}</span>
                <span>{s.name}</span>
                {i < currentStageIdx && <span className="ml-auto text-green-500 text-xs">✓ Done</span>}
                {i === currentStageIdx && <span className="ml-auto text-xs" style={{ color: "#C9A84C" }}>← Now</span>}
              </div>
            ))}
          </div>

          <button
            onClick={advance}
            disabled={isLastStage}
            className="w-full py-3 rounded-lg text-white font-bold text-sm shadow disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
            style={{ backgroundColor: isLastStage ? "#9ca3af" : "#0D2118" }}
          >
            {isLastStage ? "✅ Harvest Complete!" : `Advance to ${crop.stages[currentStageIdx + 1]?.name} →`}
          </button>
        </div>

        {/* All crop overview */}
        <div className="bg-white rounded-xl shadow p-4">
          <h2 className="text-base font-bold text-gray-800 mb-3">All Crops Overview</h2>
          {CROPS.map((c) => {
            const idx = stageMap[c.id] ?? 0;
            const pct = Math.round((idx / (c.stages.length - 1)) * 100);
            return (
              <div key={c.id} className="flex items-center gap-3 mb-2">
                <span className="text-xl w-6">{c.emoji}</span>
                <span className="text-sm font-semibold text-gray-700 w-20">{c.name}</span>
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div
                    className="h-2 rounded-full transition-all"
                    style={{ width: `${pct}%`, backgroundColor: "#C9A84C" }}
                  />
                </div>
                <span className="text-xs text-gray-500 w-8 text-right">{pct}%</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
