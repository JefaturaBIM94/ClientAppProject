import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import ProjectProgress from "./pages/ProjectProgress";
import Showroom from "./pages/Showroom";
import Safety from "./pages/Safety";
import Budget from "./pages/Budget";
import TimeplanMilestones from "./pages/TimeplanMilestones";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing */}
        <Route path="/" element={<Home />} />

        {/* Modules */}
        <Route path="/project-progress" element={<ProjectProgress />} />

        {/* ✅ /showroom/biw, /showroom/paint, etc */}
        <Route path="/showroom/:id" element={<Showroom />} />

        <Route path="/budget" element={<Budget />} />

        {/* ✅ Main route */}
        <Route path="/timeplan" element={<TimeplanMilestones />} />

        {/* ✅ Aliases (por si Home.tsx navega a estas rutas) */}
        <Route path="/timeplan-milestones" element={<Navigate to="/timeplan" replace />} />
        <Route path="/timeplan/milestones" element={<Navigate to="/timeplan" replace />} />

        <Route
          path="/site-logistics"
          element={<div className="p-10">SITE LOGISTICS (placeholder)</div>}
        />
        <Route
          path="/financials"
          element={<div className="p-10">FINANCIALS (placeholder)</div>}
        />
        <Route path="/safety" element={<Safety />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
