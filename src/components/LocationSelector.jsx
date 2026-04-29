import React from "react";
import locations from "../data/locations.json";

export default function LocationSelector({ selected, onSelect }) {
  return (
    <div className="mb-4">
      <label className="block text-sm font-semibold text-gray-700 mb-1">Your Location</label>
      <select value={selected} onChange={(e) => onSelect(e.target.value)} className="w-full border border-gray-300 rounded-lg p-3 text-base bg-white shadow-sm">
        <option value="">-- Select a location --</option>
        {locations.map((loc) => (
          <option key={loc.id} value={loc.id}>
            {loc.name}{loc.is_reference ? " ⭐ Reference" : ""}{loc.is_primary_target ? " 🎯 Primary Target" : ""}
          </option>
        ))}
      </select>
    </div>
  );
}
