import React from "react";

const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const plantingWindows = {
  irish_potato: [10,11,0,1], radish: [9,10,11,0,1], green_beans: [0,1,2,3,4,5,6,7,8,9,10,11],
  beetroot: [10,11,0,1,2], carrot: [10,11,0,1], tomato: [0,1,2,3,4,5,6,7,8,9,10,11],
  green_pepper: [0,1,2,3,4,5,6,7,8,9,10,11], cucumber: [0,1,2,3,4,5,6,7,8,9,10,11],
  lettuce: [10,11,0,1], spinach: [9,10,11,0,1,2], strawberry: [10,11,0,1],
  blackberry: [10,11,0,1], elderberry: [9,10,11,0,1,2], goji_berry: [3,4,5],
  raspberry: [9,10,11], blueberry: [10,11,0,1], gooseberry: [9,10], cranberry: []
};

export default function PlantingCalendar({ cropId }) {
  const optimal = plantingWindows[cropId] || [];
  return (
    <div className="bg-white rounded-xl shadow p-4 mb-4">
      <h2 className="text-lg font-bold text-gray-800 mb-3">Best Planting Months (Nsukka)</h2>
      <div className="grid grid-cols-6 gap-1">
        {months.map((m, i) => (
          <div key={m} className={`rounded-md p-2 text-center text-xs font-semibold ${optimal.includes(i) ? "bg-green-500 text-white" : "bg-red-100 text-red-400"}`}>{m}</div>
        ))}
      </div>
      <div className="flex gap-4 mt-2 text-xs text-gray-500">
        <span className="flex items-center gap-1"><span className="w-3 h-3 bg-green-500 rounded-sm inline-block"></span>Best months</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 bg-red-100 border border-red-300 rounded-sm inline-block"></span>Avoid</span>
      </div>
    </div>
  );
}
