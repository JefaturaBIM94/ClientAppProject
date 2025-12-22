import { Routes, Route } from "react-router-dom";
import App from "./App";
import ProjectProgress from "./pages/ProjectProgress";
import Showroom from "./pages/Showroom";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/project-progress" element={<ProjectProgress />} />
      <Route path="/showroom/:id" element={<Showroom />} />
    </Routes>
  );
}
