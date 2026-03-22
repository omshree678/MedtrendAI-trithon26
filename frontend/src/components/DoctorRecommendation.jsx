import React, { useEffect, useState } from "react";

// Haversine formula to calculate distance in km
const getDistance = (lat1, lng1, lat2, lng2) => {
  const toRad = (val) => (val * Math.PI) / 180;
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

function DoctorRecommendation() {
  const [location, setLocation] = useState(null);
  const [doctorList, setDoctorList] = useState([]);

  const doctors = [
    { id: 1, name: "Dr. Rajesh Sharma", specialty: "Endocrinologist", hospital: "City Health Hospital", lat: 12.9716, lng: 77.5946 },
    { id: 2, name: "Dr. Anita Verma", specialty: "Cardiologist", hospital: "Heart Care Center", lat: 12.9611, lng: 77.6387 },
    { id: 3, name: "Dr. Vivek Mehta", specialty: "Neurologist", hospital: "Global Neuro Hospital", lat: 12.9800, lng: 77.6100 }
  ];

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const userLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setLocation(userLoc);

        // Calculate distance for each doctor
        const updatedList = doctors.map((doc) => ({
          ...doc,
          distance: getDistance(userLoc.lat, userLoc.lng, doc.lat, doc.lng).toFixed(2)
        }));

        // Sort doctors by closest distance
        updatedList.sort((a, b) => a.distance - b.distance);
        setDoctorList(updatedList);
      });
    } else {
      setDoctorList(doctors); // fallback: show all
    }
  }, []);

  return (
    <div>
      {location && (
        <div className="alert alert-info fw-semibold">
          📍 Your Location: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
        </div>
      )}

      {doctorList.map((doctor) => (
        <div
          key={doctor.id}
          className="card p-3 mb-3 shadow-sm"
          style={{ transition: "transform 0.2s", cursor: "pointer" }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.02)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        >
          <h5>{doctor.name}</h5>
          <p><strong>Specialty:</strong> {doctor.specialty}</p>
          <p><strong>Hospital:</strong> {doctor.hospital}</p>
          <p><strong>Distance:</strong> {doctor.distance} km</p>
          <button className="btn btn-success">Book Appointment</button>
        </div>
      ))}
    </div>
  );
}

export default DoctorRecommendation;