import React from "react";
import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar navbar-expand-lg bg-white shadow-sm px-4 py-3">

      {/* Logo / App Name */}
      <Link to="/" className="navbar-brand text-success fw-bold">
        HealthAI
      </Link>

      {/* Navigation Links */}
      <div className="collapse navbar-collapse">
        <ul className="navbar-nav me-auto mb-2 mb-lg-0">
          <li className="nav-item">
            <Link to="/" className="nav-link">
              Home
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/dashboard" className="nav-link">
              Dashboard
            </Link>
          </li>
        </ul>
      </div>

      {/* Right side: Language + Profile */}
      <div className="d-flex align-items-center gap-3">


        {/* Profile / Login */}
        <Link to="/profile" className="btn btn-outline-success">
          Profile
        </Link>

      </div>

    </nav>
  );
}

export default Navbar;