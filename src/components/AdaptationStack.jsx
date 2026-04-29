import React, { useState } from "react";

const costColors = { Low: "bg-green-100 text-green-800", Medium: "bg-yellow-100 text-yellow-800", High: "bg-red-100 text-red-800" };

export default function AdaptationStack({ interventions, baseScore }) {
  const [expanded, setExpanded] = useState(null);
  if (!interventions || interventions.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow p-4 mb-4">
        <h2 className="text-lg font-bold text-gray-800 mb-2">Adaptation Stack</h2>
        <p className="text-gray-500 text-sm">No adaptation interventions available. This crop is not recommended outside highland zones.</p>
      </div>
    );
  }
  return (
    <div className="bg-white rounded-xl shadow p-4 mb-4">
      <h2 className="text-lg font-bold text-gray-800 mb-1">Adaptation Stack</h2>
      <p className="text-sm text-gray-500 mb-3">Tap each step to see details, local source, and score improvement.</p>
      {interventions.map((item, index) => {
        const runningScore = Math.min(100, baseScore + interventions.slice(0, index + 1).reduce((s, i) => s + i.boost, 0));
        const isOpen = expanded === index;
        return (
          <div key={item.name} className="border border-gray-200 rounded-lg mb-2 overflow-hidden">
            <button onClick={() => setExpanded(isOpen ? null : index)} className="w-full flex items-center justify-between p-3 text-left bg-gray-50 hover:bg-gray-100">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-sm text-gray-800">{index + 1}. {item.name}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${costColors[item.cost]}`}>{item.cost} Cost</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-green-600 font-bold text-sm">+{item.boost}pts</span>
                <span className="text-gray-400 text-xs">{isOpen ? "▲" : "▼"}</span>
              </div>
            </button>
            {isOpen && (
              <div className="p-3 bg-white text-sm text-gray-700 border-t border-gray-100">
                <p className="mb-2">{item.description}</p>
                <p className="text-xs text-blue-700 font-semibold">📍 Where to get it: {item.source}</p>
                <p className="text-xs text-green-700 font-semibold mt-1">📈 Score after this step: {runningScore}%</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
