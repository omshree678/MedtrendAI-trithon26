import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import ReportHistory from "./pages/ReportHistory";
import DoctorBooking from "./pages/DoctorBooking";
import EmergencyPage from "./pages/EmergencyPage";
import LoginSignup from "./pages/LoginSignup";
import HospitalFinder from "./components/HospitalFinder";

function App() {
  return (
    <Router>

      {/* ✅ Removed Bootstrap container */}
      <div style={{ marginTop: "20px" }}>

        {/* Routes */}
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/home" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/hospital-finder" element={<HospitalFinder />} />
          <Route path="/reports" element={<ReportHistory />} />
          <Route path="/doctor-booking" element={<DoctorBooking />} />
          <Route path="/emergency" element={<EmergencyPage />} />
          <Route path="/login-signup" element={<LoginSignup />} />
        </Routes>

      </div>

    </Router>
  );
}

export default App;