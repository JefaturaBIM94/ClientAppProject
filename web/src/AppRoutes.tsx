import { Routes, Route, Navigate } from "react-router-dom";
import VideoBasedHome from "./videobased/VideoBasedHome";
import Home from "./pages/Home";
import ProjectProgress from "./pages/ProjectProgress";
import Showroom from "./pages/Showroom";
import Safety from "./pages/Safety";
import Budget from "./pages/Budget";
import TimeplanMilestones from "./pages/TimeplanMilestones";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<VideoBasedHome />} />
      <Route path="/videobased" element={<VideoBasedHome />} />

      <Route path="/legacy" element={<Home />} />
      <Route path="/project-progress" element={<ProjectProgress />} />
      <Route path="/showroom/:id" element={<Showroom />} />
      <Route path="/budget" element={<Budget />} />
      <Route path="/timeplan" element={<TimeplanMilestones />} />
      <Route path="/timeplan-milestones" element={<Navigate to="/timeplan" replace />} />
      <Route path="/timeplan/milestones" element={<Navigate to="/timeplan" replace />} />
      <Route path="/site-logistics" element={<div className="p-10">SITE LOGISTICS (placeholder)</div>} />
      <Route path="/financials" element={<div className="p-10">FINANCIALS (placeholder)</div>} />
      <Route path="/safety" element={<Safety />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
