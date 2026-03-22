import React from "react";
import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="container text-center mt-5">
      {/* Moved this inside the return so it doesn't break your app */}
      <h1 style={{color:"blue"}}>THIS IS HOME PAGE</h1>

      {/* Title */}
      <h1 className="display-4 fw-bold">
        AI Powered Health Dashboard
      </h1>

      <p className="lead text-muted mt-3">
        Upload your medical reports and let AI detect future health risks like
        diabetes, heart disease, and more.
      </p>

      {/* Main Buttons */}
      <div className="mt-4">
        <Link to="/dashboard" className="btn btn-primary btn-lg m-2">
          Go to Dashboard
        </Link>

        <Link to="/reports" className="btn btn-outline-primary btn-lg m-2">
          View Reports
        </Link>
      </div>

      {/* Features Section */}
      <div className="row mt-5">

        <div className="col-md-3">
          <div className="card shadow-sm p-4">
            <h4>📊 AI Prediction</h4>
            <p className="text-muted">
              Predict diseases early using AI analysis of medical reports.
            </p>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow-sm p-4">
            <h4>📄 Report Upload</h4>
            <p className="text-muted">
              Upload PDF or image reports for instant analysis.
            </p>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow-sm p-4">
            <h4>🏥 Nearby Doctors</h4>
            <p className="text-muted">
              Get doctor recommendations based on location.
            </p>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow-sm p-4">
            <h4>🚑 Emergency Help</h4>
            <p className="text-muted">
              Quickly find nearby hospitals during emergencies.
            </p>
          </div>
        </div>

      </div>

      {/* Call To Action */}
      <div className="mt-5">
        <Link to="/dashboard" className="btn btn-success btn-lg">
          Start Health Analysis
        </Link>
      </div>

    </div>
  );
}

export default Home;