import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

/**
 * MedTrend AI - Doctor Booking Component
 * Next-Level Glassmorphism UI + Animated Effects
 */

function DoctorBooking() {
  const navigate = useNavigate();

  const [location, setLocation] = useState(null);
  const [manualLocation, setManualLocation] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [message, setMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const getDistance = (lat1, lng1, lat2, lng2) => {
    const toRad = (v) => (v * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return (2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
  };

  const fetchNearbyDoctors = async (lat, lng) => {
    setLoading(true);
    try {
      const query = `
        [out:json][timeout:30];
        (
          node["amenity"~"doctors|clinic|hospital"](around:15000,${lat},${lng});
          way["amenity"~"doctors|clinic|hospital"](around:15000,${lat},${lng});
        );
        out center;
      `;
      const response = await fetch(
        `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`
      );
      const data = await response.json();
      if (data && data.elements) {
        const mappedResults = data.elements.map((el) => {
          const dLat = el.lat || (el.center && el.center.lat);
          const dLng = el.lon || (el.center && el.center.lon);
          return {
            id: el.id,
            name: el.tags["name:en"] || el.tags.name || "Medical Center",
            specialty:
              (el.tags.speciality || el.tags.healthcare || el.tags.amenity || "General Medicine")
                .replace(/_/g, " ")
                .toUpperCase(),
            address: el.tags["addr:street"] || el.tags["addr:full"] || el.tags["addr:city"] || "Local Area",
            distance: getDistance(lat, lng, dLat, dLng),
          };
        });
        mappedResults.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));
        setDoctors(mappedResults);
      }
    } catch (err) {
      console.error(err);
      setMessage("⚠️ Could not fetch nearby doctors. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleManualSearch = async () => {
    if (!manualLocation) return alert("Enter a location first");
    setLoading(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${manualLocation}`
      );
      const data = await res.json();
      if (!data.length) {
        alert("Location not found");
        setLoading(false);
        return;
      }
      const coords = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
      setLocation(coords);
      fetchNearbyDoctors(coords.lat, coords.lng);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleRefreshLocation = useCallback(() => {
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setLocation(coords);
        fetchNearbyDoctors(coords.lat, coords.lng);
      },
      () => {
        alert("Please enable GPS for current location.");
        setLoading(false);
      }
    );
  }, []);

  const handleBooking = (doctorName) => {
    setSelectedDoctor(doctorName);
    setMessage(`✨ Booking request sent to ${doctorName}!`);
    setTimeout(() => setMessage(""), 5000);
  };

  useEffect(() => {
    handleRefreshLocation();
  }, [handleRefreshLocation]);

  const filteredDoctors = doctors.filter((doc) =>
    doc.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        minHeight: "100vh",
        background: "radial-gradient(circle at top left, #f0f7ff, #dbe4ff)",
        padding: "20px",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      {/* Navbar */}
      <div className="container mt-2 mb-4 d-flex justify-content-between align-items-center">
        <motion.button
          whileHover={{ x: -5, scale: 1.05 }}
          onClick={() => navigate("/dashboard")}
          className="btn shadow"
          style={{
            background: "rgba(255,255,255,0.8)",
            borderRadius: "14px",
            fontWeight: "600",
            backdropFilter: "blur(10px)",
          }}
        >
          ← Dashboard
        </motion.button>
        <h4 className="fw-bold text-primary animate__animated animate__fadeIn">Nearby Medical Services</h4>
      </div>

      {/* Location & Search */}
      <motion.div
        className="container p-4 shadow-lg rounded-4 mb-4"
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 80 }}
        style={{
          background: "rgba(255,255,255,0.65)",
          backdropFilter: "blur(25px)",
          border: "1px solid rgba(255,255,255,0.3)",
        }}
      >
        <div className="row g-3">
          <div className="col-md-6">
            <label className="small fw-bold text-muted mb-2">SEARCH OTHER AREA</label>
            <div className="d-flex gap-2">
              <motion.input
                type="text"
                placeholder="e.g. London, Mumbai"
                className="form-control border-0 shadow-sm px-4"
                style={{
                  borderRadius: "15px",
                  height: "50px",
                  background: "rgba(255,255,255,0.45)",
                  backdropFilter: "blur(15px)",
                  boxShadow: "0 4px 15px rgba(0,0,0,0.05)",
                }}
                value={manualLocation}
                onChange={(e) => setManualLocation(e.target.value)}
                whileFocus={{ scale: 1.02, boxShadow: "0 0 20px rgba(15,105,255,0.3)" }}
              />
              <motion.button
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleManualSearch}
                className="btn shadow"
                style={{
                  borderRadius: "15px",
                  background: "linear-gradient(135deg, #0f69ff, #00f2fe)",
                  color: "#fff",
                  fontWeight: "600",
                }}
              >
                Find
              </motion.button>
            </div>
          </div>

          <div className="col-md-6 d-flex flex-column justify-content-end">
            <label className="small fw-bold text-muted mb-2">AUTO-DETECT</label>
            <motion.button
              whileHover={{ scale: 1.03, boxShadow: "0 15px 30px rgba(15,105,255,0.3)" }}
              whileTap={{ scale: 0.97 }}
              onClick={handleRefreshLocation}
              className="btn w-100 d-flex align-items-center justify-content-center gap-2"
              style={{
                height: "50px",
                borderRadius: "15px",
                background: "linear-gradient(135deg, #0f69ff, #00f2fe)",
                color: "white",
                fontWeight: "600",
                backdropFilter: "blur(5px)",
              }}
            >
              <motion.span
                animate={{ rotate: [0, 20, -20, 0] }}
                transition={{ repeat: Infinity, duration: 2 }}
                style={{ display: "inline-block" }}
              >
                📍
              </motion.span>
              Get My Current Location
            </motion.button>
          </div>
        </div>

        <div className="mt-4">
          <motion.input
            type="text"
            placeholder="Filter by facility name or specialty..."
            className="form-control border-0 shadow-sm px-4"
            style={{
              borderRadius: "15px",
              height: "45px",
              background: "rgba(255,255,255,0.5)",
              backdropFilter: "blur(15px)",
              boxShadow: "0 4px 15px rgba(0,0,0,0.05)",
            }}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            whileFocus={{ scale: 1.02, boxShadow: "0 0 15px rgba(15,105,255,0.3)" }}
          />
        </div>
      </motion.div>

      {/* Doctor Listing */}
      <div className="container">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div key="loader" className="text-center py-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                className="spinner-border text-primary"
                style={{ width: "3rem", height: "3rem" }}
              />
              <p className="mt-3 fw-bold text-muted">Locating the best specialists...</p>
            </motion.div>
          ) : (
            <motion.div key="list" className="row g-4" initial="hidden" animate="show" variants={{
              hidden: {},
              show: { transition: { staggerChildren: 0.08 } },
            }}>
              {filteredDoctors.length > 0 ? (
                filteredDoctors.map((doc, i) => (
                  <motion.div
                    className="col-12 col-md-6 col-lg-4"
                    key={doc.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -10, scale: 1.02, boxShadow: "0 20px 35px rgba(0,0,0,0.1)" }}
                    transition={{ type: "spring", stiffness: 90 }}
                  >
                    <div
                      className="p-4 h-100 d-flex flex-column position-relative"
                      style={{
                        background: "linear-gradient(135deg, rgba(255,255,255,0.65), rgba(240,247,255,0.35))",
                        backdropFilter: "blur(15px)",
                        borderRadius: "24px",
                        border: selectedDoctor === doc.name ? "2px solid #0f69ff" : "2px solid transparent",
                        transition: "border 0.3s ease",
                      }}
                    >
                      <div className="d-flex justify-content-between mb-3 align-items-start">
                        <div className="bg-primary bg-opacity-10 p-3 rounded-4" style={{ fontSize: "1.3rem" }}>🏥</div>
                        <span className="badge rounded-pill bg-white text-primary border px-3 py-2 shadow-sm">{doc.distance} km</span>
                      </div>
                      <h6 className="fw-bold mb-1 text-dark">{doc.name}</h6>
                      <p className="small text-primary fw-bold mb-3">{doc.specialty}</p>
                      <p className="small text-muted mb-4 d-flex gap-2"><span>📍</span>{doc.address}</p>

                      <div className="mt-auto">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleBooking(doc.name)}
                          className="btn w-100 py-2 shadow-sm"
                          style={{
                            borderRadius: "14px",
                            fontWeight: "600",
                            background: "linear-gradient(135deg, #007bff, #0056b3)",
                            color: "#fff",
                          }}
                        >
                          Book Appointment
                        </motion.button>
                      </div>

                      {selectedDoctor === doc.name && (
                        <motion.div layoutId="active-highlight" className="position-absolute bottom-0 start-0 w-100" style={{ height: "5px", background: "#007bff", borderRadius: "0 0 24px 24px" }} />
                      )}
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-5 w-100">
                  <h5 className="text-muted">No facilities found. Try another area.</h5>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Success Message */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed-bottom p-4 d-flex justify-content-center"
            style={{ zIndex: 1000 }}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="shadow-lg rounded-pill px-5 py-3 d-flex align-items-center gap-3"
              style={{ background: "#28a745", color: "white" }}
            >
              <span style={{ fontSize: "1.2rem" }}>✅</span>
              <span className="fw-bold">{message}</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default DoctorBooking;