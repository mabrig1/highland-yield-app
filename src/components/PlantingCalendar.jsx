import React from "react";
import crops from "../data/crops.json";

const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export default function PlantingCalendar({ cropId, locationName }) {
  const crop = crops.find((c) => c.id === cropId);
  const optimal = crop?.planting_months ?? [];

  return (
    <div className="bg-white rounded-xl shadow p-4 mb-4">
      <h2 className="text-lg font-bold text-gray-800 mb-1">Best Planting Months</h2>
      {locationName && <p className="text-xs text-gray-500 mb-3">Recommended timing for {locationName}</p>}
      {optimal.length === 0 ? (
        <div className="bg-red-50 border border-red-300 rounded-lg p-3 text-sm text-red-700">
          No planting window available — this crop is not recommended for cultivation in Nigeria outside its native highland zone.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-6 gap-1">
            {months.map((m, i) => (
              <div key={m} className={`rounded-md p-2 text-center text-xs font-semibold ${optimal.includes(i) ? "bg-green-500 text-white" : "bg-red-100 text-red-400"}`}>{m}</div>
            ))}
          </div>
          <div className="flex gap-4 mt-2 text-xs text-gray-500">
            <span className="flex items-center gap-1"><span className="w-3 h-3 bg-green-500 rounded-sm inline-block"></span>Best months</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 bg-red-100 border border-red-300 rounded-sm inline-block"></span>Avoid</span>
          </div>
        </>
      )}
    </div>
  );
}
