import React, { useState } from "react";
import crops from "../data/crops.json";

export default function CropSelector({ selected, onSelect }) {
  const [tab, setTab] = useState("vegetable");
  const filtered = crops.filter((c) => c.category === tab);

  function switchTab(newTab) {
    setTab(newTab);
    onSelect("");
  }

  return (
    <div className="mb-4">
      <div className="flex mb-3 rounded-lg overflow-hidden border border-gray-300">
        <button onClick={() => switchTab("vegetable")} className={`flex-1 py-2 text-sm font-semibold ${tab === "vegetable" ? "bg-green-600 text-white" : "bg-white text-gray-600"}`}>🥬 Vegetables</button>
        <button onClick={() => switchTab("exotic_berry")} className={`flex-1 py-2 text-sm font-semibold ${tab === "exotic_berry" ? "bg-red-500 text-white" : "bg-white text-gray-600"}`}>🍓 Exotic Berries</button>
      </div>
      <label className="block text-sm font-semibold text-gray-700 mb-1">Select Crop</label>
      <select value={selected} onChange={(e) => onSelect(e.target.value)} className="w-full border border-gray-300 rounded-lg p-3 text-base bg-white shadow-sm">
        <option value="">-- Select a crop --</option>
        {filtered.map((crop) => (
          <option key={crop.id} value={crop.id}>
            {crop.name}{crop.highland_only ? " 🏔️" : ""}{!crop.replicable ? " ❌ Highland Only" : ""}
          </option>
        ))}
      </select>
    </div>
  );
}
