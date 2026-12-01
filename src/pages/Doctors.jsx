import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";
import "./Doctors.css";

function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [clinics, setClinics] = useState([]);

  useEffect(() => {
      fetch("https://smartqueue-backend-qh1l.onrender.com/api/doctors", {
            headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
           },
       })
      .then((response) => response.json())
      .then((data) => {
        setDoctors(data);
      })
      .catch((error) => {
        console.error("Error fetching doctors:", error);
      });
    }, []);

        useEffect(() => {
         fetch("https://smartqueue-backend-qh1l.onrender.com/api/clinics", {
               headers: {
               Authorization: `Bearer ${localStorage.getItem("token")}`,
             },
       })
      .then((response) => response.json())
      .then((data) => {
        setClinics(data);
      })
      .catch((error) => {
        console.error("Error fetching clinics:", error);
      });
  }, []);

  return (
    <>
      <Navbar />

      <main className="doctors-page">
  <h1>Our Doctors</h1>
  <p>Choose a doctor and book your appointment.</p>

  <div className="doctors-grid">
    {doctors.map((doctor) => {
      const clinic = clinics.find(
        (item) => item._id === doctor.clinicId
      );

      return (
        <div className="doctor-card" key={doctor._id}>
          <div className="doctor-icon">
            <span>🩺</span>
          </div>

          <h2>{doctor.doctorName}</h2>
          <p>{doctor.specialization}</p>
          <p>Experience: {doctor.experience}</p>
          <p>Clinic: {clinic?.clinicName || "Clinic not found"}</p>

          <Link
            to="/book-appointment"
            state={{
              doctorId: doctor._id,
              clinicId: doctor.clinicId,
            }}
          >
            <button>Book Appointment</button>
          </Link>
        </div>
      );
    })}
  </div>
</main>
    </>
  );
}

export default Doctors;