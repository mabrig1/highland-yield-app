import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import BottomNav from "./components/BottomNav";
import Home from "./pages/Home";
import ClimateTracker from "./pages/ClimateTracker";
import CropGuide from "./pages/CropGuide";
import PestScanner from "./pages/PestScanner";
import YieldPredictor from "./pages/YieldPredictor";
import AIAdvisor from "./pages/AIAdvisor";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/climate" element={<ClimateTracker />} />
        <Route path="/guide" element={<CropGuide />} />
        <Route path="/pest" element={<PestScanner />} />
        <Route path="/yield" element={<YieldPredictor />} />
        <Route path="/advisor" element={<AIAdvisor />} />
      </Routes>
      <BottomNav />
    </BrowserRouter>
  );
}
