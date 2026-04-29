import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

const TABS = [
  { path: "/", label: "Home", icon: "🏠" },
  { path: "/climate", label: "Climate", icon: "🌡️" },
  { path: "/guide", label: "Guide", icon: "🌿" },
  { path: "/pest", label: "Pest", icon: "🔬" },
  { path: "/yield", label: "Yield", icon: "📊" },
  { path: "/advisor", label: "Advisor", icon: "🤖" },
];

export default function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bottom-nav z-50 shadow-2xl"
      style={{ backgroundColor: "#0D2118" }}
    >
      <div className="flex max-w-lg mx-auto">
        {TABS.map((tab) => {
          const active = location.pathname === tab.path;
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className="flex-1 flex flex-col items-center justify-center py-2 text-xs transition-colors"
              style={{ color: active ? "#C9A84C" : "#6b7280" }}
            >
              <span className="text-lg leading-tight">{tab.icon}</span>
              <span className="mt-0.5 font-semibold">{tab.label}</span>
              {active && (
                <span className="mt-0.5 w-1 h-1 rounded-full" style={{ backgroundColor: "#C9A84C" }} />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
