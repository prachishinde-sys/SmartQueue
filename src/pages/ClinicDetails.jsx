import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { Link, useLocation } from "react-router-dom";

function ClinicDetails() {
  const location = useLocation();

  const clinicId = location.state?.clinicId;
  const patientInfo = location.state?.patientInfo || {};
  console.log("ClinicDetails Clinic ID:", clinicId);

  const [clinic, setClinic] = useState(null);
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    // Fetch clinics
      fetch("https://smartqueue-backend-qh1l.onrender.com/api/clinics", {
        headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
     },
     })
      .then((response) => response.json())
      .then((data) => {
        const selectedClinic = data.find(
          (item) => item._id === clinicId
        );

        setClinic(selectedClinic);
      })
      .catch((error) => {
        console.error("Error fetching clinic:", error);
      });

    // Fetch doctors
      fetch("https://smartqueue-backend-qh1l.onrender.com/api/doctors", {
            headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
      })
      .then((response) => response.json())
      .then((data) => {
        const clinicDoctors = data.filter(
          (doctor) => doctor.clinicId === clinicId
        );

        setDoctors(clinicDoctors);
      })
      .catch((error) => {
        console.error("Error fetching doctors:", error);
      });
  }, [clinicId]);

  return (
    <>
      <Navbar />

      <main className="clinic-details-page">
        <h1>
          {clinic?.clinicName || "Clinic Details"}
        </h1>

        <p>
          📍 {clinic?.location || "Location not available"}
        </p>

        <div className="clinic-location">
          <p>📍 Clinic Location</p>

          <a
           href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
           clinic?.location || "Kolhapur, Maharashtra"
          )}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            View on Map
          </a>
        </div>

        <p>
          {clinic?.clinicName || "This clinic"} provides quality
          healthcare services with experienced doctors.
        </p>

        <h2>Available Doctors</h2>

            {doctors.length > 0 ? (
          <div className="doctors-list">
          {doctors.map((doctor) => (
          <div className="doctor-card" key={doctor._id}>
              <h3>{doctor.doctorName}</h3>

              <p>{doctor.specialization}</p>

              <p>
                Experience: {doctor.experience}
              </p>

              <Link
                to="/book-appointment"
                state={{
                     clinicId: clinicId,
                     doctorId: doctor._id,
                     patientInfo: patientInfo,
                  }}
              >
                <button>Book Appointment</button>
              </Link>
                 </div>
              ))}
             </div>
             ) : (
          <div className="doctor-card">
            <h3>No doctor available</h3>
            <p>Please check this clinic later.</p>
          </div>
        )}
      </main>
    </>
  );
}

export default ClinicDetails;