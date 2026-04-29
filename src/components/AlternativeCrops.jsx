import React, { useMemo } from "react";
import crops from "../data/crops.json";
import { calculateScore } from "../utils/scoringEngine";

export default function AlternativeCrops({ location, currentCropId, currentProjectedScore }) {
  const threshold = currentProjectedScore != null ? Math.max(60, currentProjectedScore) : 70;

  const ranked = useMemo(() => {
    if (!location) return [];
    return crops
      .filter((c) => c.id !== currentCropId)
      .map((c) => ({ ...c, score: calculateScore(c, location) }))
      .filter((c) => c.score >= threshold)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  }, [location, currentCropId, threshold]);

  if (!location || ranked.length === 0) return null;

  return (
    <div className="bg-white rounded-xl shadow p-4 mb-4">
      <h2 className="text-lg font-bold text-gray-800 mb-1">Better Alternatives for {location.name}</h2>
      <p className="text-sm text-gray-500 mb-3">Crops scoring {threshold}% or higher with little or no adaptation needed.</p>
      <div className="grid grid-cols-2 gap-2">
        {ranked.map((crop) => (
          <div key={crop.id} className="border border-green-200 bg-green-50 rounded-lg p-3 text-center">
            <p className="font-semibold text-sm text-gray-800">{crop.name}</p>
            <p className="text-green-700 font-bold text-xl">{crop.score}%</p>
            <p className="text-xs text-gray-500">{crop.days_to_harvest} days</p>
            <p className="text-xs text-gray-400">{crop.category === "exotic_berry" ? "🍓 Berry" : "🥬 Vegetable"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
