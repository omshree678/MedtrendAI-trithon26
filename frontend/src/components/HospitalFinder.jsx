import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

// ✅ Haversine formula to calculate distance in km
const getDistance = (lat1, lng1, lat2, lng2) => {
  const toRad = (val) => (val * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

function HospitalFinder() {
  const navigate = useNavigate();
  const [location, setLocation] = useState(null);
  const [hospitalList, setHospitalList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Styling background to match MedTrend AI
    document.body.style.backgroundImage = "url('/assets/medical-bg.jpg')";
    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundAttachment = "fixed";

    const fetchHospitals = async (lat, lng) => {
      try {
        // ✅ Real-time Overpass API Query (10km radius around user)
        const query = `
          [out:json][timeout:25];
          (
            node["amenity"="hospital"](around:10000, ${lat}, ${lng});
            way["amenity"="hospital"](around:10000, ${lat}, ${lng});
            relation["amenity"="hospital"](around:10000, ${lat}, ${lng});
          );
          out center;
        `;
        const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;
        
        const response = await fetch(url);
        const data = await response.json();

        if (data.elements) {
          const results = data.elements.map((el) => {
            const hLat = el.lat || (el.center && el.center.lat);
            const hLng = el.lon || (el.center && el.center.lon);
            return {
              id: el.id,
              name: el.tags.name || "Unknown Hospital",
              lat: hLat,
              lng: hLng,
              address: el.tags["addr:street"] || "Address not available",
              distance: getDistance(lat, lng, hLat, hLng).toFixed(2)
            };
          });

          // Sort by nearest
          results.sort((a, b) => a.distance - b.distance);
          setHospitalList(results);
        }
      } catch (err) {
        setError("Failed to fetch real-time data. Please check your connection.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const userLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setLocation(userLoc);
          fetchHospitals(userLoc.lat, userLoc.lng);
        },
        () => {
          setError("Location access denied. Enable GPS to find hospitals.");
          setLoading(false);
        }
      );
    }

    return () => { document.body.style.background = ""; };
  }, []);

  const openInMaps = (lat, lng) => {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, "_blank");
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ minHeight: "100vh", padding: "40px", fontFamily: "'Poppins', sans-serif" }}>
      <motion.button 
        whileHover={{ x: -5 }} 
        onClick={() => navigate("/dashboard")}
        style={{ border: "none", background: "rgba(15,105,255,0.2)", color: "#0f69ff", padding: "10px 25px", borderRadius: "12px", fontWeight: "600", marginBottom: "30px", backdropFilter: "blur(10px)" }}
      >
        ← Back to Dashboard
      </motion.button>

      <div className="text-center mb-5">
        <h1 className="fw-bold" style={{ color: "#0f69ff" }}>Real-Time Hospital Finder</h1>
        <p className="text-dark">Scanning your area for the nearest medical facilities...</p>
      </div>

      <div className="container">
        {loading ? (
          <div className="text-center p-5">
            <div className="spinner-border text-primary mb-3" role="status"></div>
            <p className="fw-bold">Scanning Medical Database...</p>
          </div>
        ) : error ? (
          <div className="alert alert-danger text-center shadow-sm" style={{ borderRadius: "15px" }}>{error}</div>
        ) : (
          <div className="row g-4">
            <AnimatePresence>
              {hospitalList.map((hospital, index) => (
                <div key={hospital.id} className="col-md-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ scale: 1.02 }}
                    className="card p-4 border-0 shadow-lg h-100"
                    style={{ borderRadius: "25px", background: "rgba(255, 255, 255, 0.85)", backdropFilter: "blur(10px)" }}
                  >
                    <div className="d-flex justify-content-between">
                      <h4 className="fw-bold" style={{ color: "#0f69ff" }}>{hospital.name}</h4>
                      <span className="badge bg-info text-dark" style={{ height: "fit-content" }}>{hospital.distance} km</span>
                    </div>
                    <p className="text-muted small mb-4">{hospital.address}</p>
                    <button 
                      className="btn w-100 p-3 fw-bold" 
                      style={{ backgroundColor: "#0f69ff", color: "#fff", borderRadius: "15px" }}
                      onClick={() => openInMaps(hospital.lat, hospital.lng)}
                    >
                      Get Live Directions
                    </button>
                  </motion.div>
                </div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default HospitalFinder;