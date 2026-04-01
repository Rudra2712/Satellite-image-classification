import { BrowserRouter as Router, Routes, Route, NavLink } from "react-router-dom";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import "./App.css";

export default function App() {
  return (
    <Router>
      <Navbar />
      <div className="app-nav-tabs">
        <NavLink to="/" end className={({ isActive }) => isActive ? "nav-tab active" : "nav-tab"}>
          📊 Dashboard
        </NavLink>
        <NavLink to="/history" className={({ isActive }) => isActive ? "nav-tab active" : "nav-tab"}>
          🕒 History
        </NavLink>
      </div>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/history" element={<History />} />
      </Routes>
    </Router>
  );
}
