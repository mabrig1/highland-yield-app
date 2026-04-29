import React, { useState } from "react";
import LocationSelector from "../components/LocationSelector";
import CropSelector from "../components/CropSelector";
import ScoreDisplay from "../components/ScoreDisplay";
import AdaptationStack from "../components/AdaptationStack";
import AlternativeCrops from "../components/AlternativeCrops";
import PlantingCalendar from "../components/PlantingCalendar";
import locations from "../data/locations.json";
import crops from "../data/crops.json";
import { calculateScore, getStatus, getProjectedScore } from "../utils/scoringEngine";

function getAltitudeWarning(crop, location) {
  if (!crop || !location) return null;
  if (crop.highland_only && location.altitude < crop.altitude_min) {
    return `${crop.name} performs best above ${crop.altitude_min}m. ${location.name} sits at only ${location.altitude}m.`;
  }
  return null;
}

export default function Home() {
  const [locationId, setLocationId] = useState("");
  const [cropId, setCropId] = useState("");
  const location = locations.find((l) => l.id === locationId);
  const crop = crops.find((c) => c.id === cropId);
  const josScore = crop ? crop.jos_reference_score : null;
  const baseScore = crop && location ? calculateScore(crop, location) : null;
  const projectedScore = crop && baseScore !== null ? getProjectedScore(baseScore, crop.interventions || []) : null;
  const status = baseScore !== null ? getStatus(baseScore) : null;
  const altitudeWarning = getAltitudeWarning(crop, location);
  const replicationBadge = projectedScore !== null && josScore !== null && projectedScore >= josScore * 0.85;

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-lg mx-auto px-4 py-6 pb-24">
        <div className="rounded-xl p-5 mb-6 text-white text-center shadow-lg" style={{ backgroundColor: "#0D2118" }}>
          <h1 className="text-2xl font-bold">🌱 Highland Yield Replication</h1>
          <p className="text-sm mt-1" style={{ color: "#C9A84C" }}>Jos to Nsukka — Crop Adaptation Engine for Nigeria</p>
          <p className="text-xs mt-2 text-green-300">What Jos farmers grow — and how you can grow it too</p>
        </div>
        <div className="bg-white rounded-xl shadow p-4 mb-4">
          <LocationSelector selected={locationId} onSelect={setLocationId} />
          <CropSelector selected={cropId} onSelect={setCropId} />
          {location && (
            <div className="grid grid-cols-2 gap-2 mt-3">
              <div className="bg-gray-50 rounded-lg p-2 text-xs text-gray-600">🌡️ Temperature<strong className="block text-gray-800 text-sm">{location.temp}°C</strong></div>
              <div className="bg-gray-50 rounded-lg p-2 text-xs text-gray-600">💧 Humidity<strong className="block text-gray-800 text-sm">{location.humidity}%</strong></div>
              <div className="bg-gray-50 rounded-lg p-2 text-xs text-gray-600">🌧️ Rainfall<strong className="block text-gray-800 text-sm">{location.rainfall}mm/yr</strong></div>
              <div className="bg-gray-50 rounded-lg p-2 text-xs text-gray-600">⛰️ Altitude<strong className="block text-gray-800 text-sm">{location.altitude}m</strong></div>
            </div>
          )}
        </div>
        {crop && location && (
          <>
            <ScoreDisplay josScore={josScore} baseScore={baseScore} projectedScore={projectedScore} status={status} altitudeWarning={altitudeWarning} replicationBadge={replicationBadge} />
            <div className="bg-white rounded-xl shadow p-4 mb-4">
              <h2 className="text-lg font-bold text-gray-800 mb-2">Crop Profile</h2>
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-gray-50 rounded-lg p-2 text-xs text-gray-600">⏱️ Days to Harvest<strong className="block text-gray-800 text-sm">{crop.days_to_harvest}</strong></div>
                <div className="bg-gray-50 rounded-lg p-2 text-xs text-gray-600">🌡️ Optimal Temp<strong className="block text-gray-800 text-sm">{crop.optimal_temp_min}–{crop.optimal_temp_max}°C</strong></div>
                <div className="bg-gray-50 rounded-lg p-2 text-xs text-gray-600">⛰️ Min Altitude<strong className="block text-gray-800 text-sm">{crop.altitude_min}m</strong></div>
                <div className="bg-gray-50 rounded-lg p-2 text-xs text-gray-600">🌱 Adaptability<strong className="block text-gray-800 text-sm">{crop.highland_only ? "Highland Specialist" : "Broadly Adaptable"}</strong></div>
              </div>
              {crop.varieties && <div className="mt-3 bg-blue-50 rounded-lg p-2 text-xs text-blue-800">🌿 Recommended Varieties: <strong>{crop.varieties.join(", ")}</strong></div>}
              {!crop.replicable && <div className="mt-3 bg-red-100 border border-red-300 text-red-700 rounded-lg p-2 text-xs font-semibold">❌ Not recommended outside highland zones above {crop.altitude_min}m. See alternatives below.</div>}
            </div>
            <PlantingCalendar cropId={crop.id} locationName={location.name} />
            <AdaptationStack interventions={crop.interventions} baseScore={baseScore} />
            <AlternativeCrops location={location} currentCropId={crop.id} currentProjectedScore={projectedScore} />
          </>
        )}
        {(!crop || !location) && (
          <div className="text-center text-gray-400 text-sm py-12">
            <p className="text-4xl mb-3">🌾</p>
            <p>Select a location and a crop above to see your full replication analysis.</p>
          </div>
        )}
        <div className="text-center text-xs text-gray-400 mt-4">Highland Yield Replication System — Nigeria Edition v1.0</div>
      </div>
    </div>
  );
}
