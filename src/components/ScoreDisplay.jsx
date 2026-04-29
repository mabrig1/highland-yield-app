import React from "react";

function ScoreBar({ label, score, color, sublabel }) {
  const colors = { green: "bg-green-500", yellow: "bg-yellow-400", orange: "bg-orange-500", red: "bg-red-500", darkred: "bg-red-800", gold: "bg-yellow-500" };
  return (
    <div className="mb-4">
      <div className="flex justify-between text-sm font-semibold mb-1"><span>{label}</span><span>{score}%</span></div>
      <div className="w-full bg-gray-200 rounded-full h-5">
        <div className={`h-5 rounded-full transition-all duration-700 ${colors[color] || "bg-blue-500"}`} style={{ width: `${score}%` }} />
      </div>
      {sublabel && <p className="text-xs text-gray-500 mt-1">{sublabel}</p>}
    </div>
  );
}

export default function ScoreDisplay({ josScore, baseScore, projectedScore, status, altitudeWarning, replicationBadge }) {
  return (
    <div className="bg-white rounded-xl shadow p-4 mb-4">
      <h2 className="text-lg font-bold text-gray-800 mb-3">Suitability Scores</h2>
      {altitudeWarning && <div className="bg-orange-100 border border-orange-400 text-orange-800 rounded-lg p-3 mb-3 text-sm">⚠️ {altitudeWarning}</div>}
      <ScoreBar label="⭐ Jos Reference (Highland)" score={josScore} color="gold" sublabel="What Jos farmers currently achieve" />
      <ScoreBar label="📍 Your Location Baseline" score={baseScore} color={status.color} sublabel={`Status: ${status.label}`} />
      <ScoreBar label="🌱 After Full Adaptation Stack" score={projectedScore} color={projectedScore >= 75 ? "green" : projectedScore >= 60 ? "yellow" : "orange"} sublabel="Projected score with all interventions applied" />
      {replicationBadge && <div className="mt-3 bg-green-100 border border-green-500 rounded-lg p-3 text-green-800 text-sm font-semibold text-center">✅ Jos Replication Achievable — Full adaptation stack required</div>}
      {!replicationBadge && <div className="mt-3 bg-red-50 border border-red-300 rounded-lg p-3 text-red-700 text-sm text-center">⚠️ Replication difficult — consider alternative crops below</div>}
    </div>
  );
}
