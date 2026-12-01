
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { Link, useLocation } from "react-router-dom";

function BookAppointment() {
  const location = useLocation();

  const clinicId = location.state?.clinicId;
  const doctorId = location.state?.doctorId;
  const patientInfo = location.state?.patientInfo || {};

  const [clinic, setClinic] = useState(null);
  const [doctor, setDoctor] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    // Fetch selected clinic
    fetch("https://smartqueue-backend-qh1l.onrender.com/api/clinics", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch clinics");
        }
        return response.json();
      })
      .then((data) => {
        const selectedClinic = data.find(
          (item) => item._id === clinicId
        );

        setClinic(selectedClinic || null);
      })
      .catch((error) => {
        console.error("Error fetching clinic:", error);
        setClinic(null);
      });

    // Fetch selected doctor
    fetch("https://smartqueue-backend-qh1l.onrender.com/api/doctors", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch doctors");
        }
        return response.json();
      })
      .then((data) => {
        const selectedDoctor = data.find(
          (item) => item._id === doctorId
        );

        setDoctor(selectedDoctor || null);
      })
      .catch((error) => {
        console.error("Error fetching doctor:", error);
        setDoctor(null);
      });
  }, [clinicId, doctorId]);

  return (
    <>
      <Navbar />

      <main className="book-appointment-page">
        <h1>Book Appointment</h1>

        <h2>
          {clinic
            ? clinic.clinicName
            : "Clinic not found"}
        </h2>

        <p>
          📍 {clinic
            ? clinic.location
            : "Location not available"}
        </p>

        <h3>Select Doctor</h3>

        <div className="appointment-doctor-card">
          <h4>
            {doctor
              ? doctor.doctorName
              : "Doctor not found"}
          </h4>

          <p>
            {doctor
              ? doctor.specialization
              : "Specialization not available"}
          </p>

          <p>
            Experience:{" "}
            {doctor
              ? doctor.experience ?? "Not available"
              : "Not available"}
          </p>

          {doctor && (
            <Link
              to="/date-picker"
              state={{
                clinicId,
                doctorId,
                patientInfo,
              }}
            >
              <button>Select Doctor</button>
            </Link>
          )}
        </div>
      </main>
    </>
  );
}

export default BookAppointment;
