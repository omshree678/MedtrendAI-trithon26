import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

function EmergencyPage() {
  const [location, setLocation] = useState(null);
  const [message, setMessage] = useState("");
  
  const [contacts, setContacts] = useState([]);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");

  const addContact = (e) => {
    e.preventDefault();
    if (newName && newPhone) {
      setContacts([...contacts, { id: Date.now(), name: newName, phone: newPhone }]);
      setNewName("");
      setNewPhone("");
    }
  };

  const sendMassSOS = () => {
    if (contacts.length === 0) {
      alert("Please add at least one contact first.");
      return;
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          const mapUrl = `https://www.google.com/maps?q=${lat},${lng}`;
          const sosText = `🚨 EMERGENCY SOS! I need urgent help. My live location: ${mapUrl}`;
          const encodedText = encodeURIComponent(sosText);

          // ✅ This triggers a window for each contact. 
          // Note: You must allow "Pop-ups" in your browser settings for this to work!
          contacts.forEach((contact, index) => {
            setTimeout(() => {
              window.open(`https://wa.me/${contact.phone}?text=${encodedText}`, "_blank");
            }, index * 1000); // 1 second delay between tabs to help bypass popup blockers
          });

          setMessage(`🚨 SOS tabs opened for ${contacts.length} contact(s). Click "Send" in each.`);
        },
        () => {
          alert("Unable to fetch location. Please enable GPS.");
        }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  };

  const handleContactAlert = (contact, type) => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const mapUrl = `https://www.google.com/maps?q=${lat},${lng}`;
        const sosText = `EMERGENCY! I need help. My current location: ${mapUrl}`;

        if (type === "whatsapp") {
          window.open(`https://wa.me/${contact.phone}?text=${encodeURIComponent(sosText)}`, "_blank");
        } else {
          window.location.href = `sms:${contact.phone}?body=${encodeURIComponent(sosText)}`;
        }
      },
      () => {
        alert("Unable to fetch location. Please enable GPS.");
      }
    );
  };

  const sendEmergencyAlert = () => {
    if (!navigator.geolocation) {
      setMessage("⚠ Geolocation not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setLocation({ lat, lng });
        setMessage("🚨 Emergency alert status active! Location captured.");
      },
      () => {
        setMessage("⚠ Unable to fetch your location.");
      }
    );
  };

  return (
    <div
      className="container mt-4"
      style={{
        fontFamily: "'Poppins', sans-serif",
        paddingBottom: "50px",
        background: "linear-gradient(135deg, rgba(15,105,255,0.15), rgba(220,53,69,0.15))",
        backdropFilter: "blur(20px)",
        minHeight: "100vh",
        borderRadius: "20px"
      }}
    >
      <h2
        className="fw-bold mb-4"
        style={{
          background: "linear-gradient(90deg, #0f69ff, #dc3545)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          letterSpacing: "1px"
        }}
      >
        Emergency Assistance
      </h2>

      <div className="row g-4">
        <div className="col-12 col-lg-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-4 border-0 shadow-lg"
            style={{
              borderRadius: "20px",
              background: "rgba(255,255,255,0.25)",
              backdropFilter: "blur(15px)"
            }}
          >
            <p className="mb-4 text-muted">
              Pressing the main button captures your location. Use <b>Mass SOS</b> to alert everyone.
            </p>

            <div className="d-grid gap-3">
              <motion.button
                onClick={sendEmergencyAlert}
                whileHover={{ scale: 1.05, boxShadow: "0px 0px 20px rgba(15,105,255,0.5)" }}
                whileTap={{ scale: 0.95 }}
                className="btn btn-lg"
                style={{
                  padding: "15px",
                  borderRadius: "12px",
                  background: "linear-gradient(135deg, #0f69ff, #4facfe)",
                  color: "#fff",
                  border: "none"
                }}
              >
                📍 Capture Current Location
              </motion.button>

              <motion.button
                onClick={sendMassSOS}
                whileHover={{ scale: 1.05, boxShadow: "0px 0px 20px rgba(220,53,69,0.6)" }}
                whileTap={{ scale: 0.95 }}
                className="btn btn-lg"
                style={{
                  padding: "15px",
                  borderRadius: "12px",
                  fontWeight: "bold",
                  background: "linear-gradient(135deg, #dc3545, #ff6a6a)",
                  color: "#fff",
                  border: "none"
                }}
              >
                📣 One-Tap Mass SOS (All Contacts)
              </motion.button>
            </div>

            {message && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="alert mt-3 small text-center"
                style={{
                  background: "rgba(255,193,7,0.2)",
                  backdropFilter: "blur(10px)",
                  border: "none"
                }}
              >
                {message}
              </motion.div>
            )}

            {location && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="alert mt-3 small text-center"
                style={{
                  background: "rgba(13,202,240,0.2)",
                  backdropFilter: "blur(10px)",
                  border: "none"
                }}
              >
                📍 Fixed Location: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
              </motion.div>
            )}
          </motion.div>
        </div>

        <div className="col-12 col-lg-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-4 border-0 shadow-lg"
            style={{
              borderRadius: "20px",
              background: "rgba(255,255,255,0.25)",
              backdropFilter: "blur(15px)"
            }}
          >
            <h4 className="fw-bold mb-3">Emergency Contacts</h4>

            <form onSubmit={addContact} className="mb-4">
              <div className="row g-3">
                <div className="col-6">
                  <input
                    type="text"
                    placeholder="Name"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    required
                    className="form-control"
                    style={{ borderRadius: "12px", padding: "12px", border: "none", background: "rgba(255,255,255,0.35)" }}
                  />
                </div>
                <div className="col-6">
                  <input
                    type="tel"
                    placeholder="Phone (with code)"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    required
                    className="form-control"
                    style={{ borderRadius: "12px", padding: "12px", border: "none", background: "rgba(255,255,255,0.35)" }}
                  />
                </div>
                <div className="col-12">
                  <button type="submit" className="btn btn-dark w-100 mt-2" style={{ borderRadius: "14px", padding: "12px" }}>
                    ➕ Add to Registry
                  </button>
                </div>
              </div>
            </form>

            <div style={{ maxHeight: "300px", overflowY: "auto" }}>
              <AnimatePresence>
                {contacts.length === 0 && <p className="text-muted text-center small">No contacts added.</p>}
                {contacts.map((contact) => (
                  <div key={contact.id} className="p-3 mb-2 d-flex justify-content-between align-items-center" style={{ borderRadius: "12px", background: "rgba(255,255,255,0.4)" }}>
                    <div>
                      <h6 className="mb-0 fw-bold small">{contact.name}</h6>
                      <small className="text-muted" style={{ fontSize: "0.75rem" }}>{contact.phone}</small>
                    </div>
                    <div className="d-flex gap-2">
                      <button onClick={() => handleContactAlert(contact, "whatsapp")} className="btn btn-sm btn-success">WA</button>
                      <button onClick={() => handleContactAlert(contact, "sms")} className="btn btn-sm btn-primary">SMS</button>
                    </div>
                  </div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default EmergencyPage;