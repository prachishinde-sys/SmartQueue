import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

function WalkInPatient() {
  const [patientName, setPatientName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
   
        fetch("https://smartqueue-backend-qh1l.onrender.com/api/doctors", {
          headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
       })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch doctors");
        }

        return response.json();
      })
      .then((data) => {
        console.log("Doctors:", data);
        setDoctors(data);
      })
      .catch((error) => {
        console.error("Error fetching doctors:", error);
      });
  }, []);

  return (
    <>
      <Navbar />

      <main className="walk-in-page">
        <h1>Walk-in Patient Registration</h1>

        <div className="walk-in-card">
          <label>Patient Name</label>

          <input
            type="text"
            placeholder="Enter patient name"
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
          />

          <label>Phone Number</label>

          <input
            type="tel"
            placeholder="Enter phone number"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
          />

          <label>Select Doctor</label>

          <select
            value={selectedDoctor}
            onChange={(e) => setSelectedDoctor(e.target.value)}
          >
            <option value="">Select Doctor</option>

            {doctors.map((doctor) => (
              <option key={doctor._id} value={doctor._id}>
                {doctor.doctorName} - {doctor.specialization}
              </option>
            ))}
          </select>

          <Link
            to="/common-queue"
            state={{
              patientName,
              phoneNumber,
              doctorId: selectedDoctor,
            }}
          >
            <button>Generate Token</button>
          </Link>
        </div>
      </main>
    </>
  );
}

export default WalkInPatient;