
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function WalkInPatient() {
  const navigate = useNavigate();

  const [patientName, setPatientName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [village, setVillage] = useState("");
  const [age, setAge] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          alert("Please login again.");
          navigate("/login");
          return;
        }

        const response = await fetch(
          "https://smartqueue-backend-qh1l.onrender.com/api/doctors",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch doctors.");
        }

        setDoctors(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Fetch doctors error:", error);
        alert(error.message || "Unable to load doctors.");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, [navigate]);

  const handleGenerateToken = () => {
    if (
      !patientName.trim() ||
      !phoneNumber.trim() ||
      !village.trim() ||
      !age ||
      !symptoms.trim() ||
      !selectedDoctor
    ) {
      alert("Please fill all fields.");
      return;
    }

    if (!/^[0-9]{10}$/.test(phoneNumber.trim())) {
      alert("Please enter a valid 10-digit phone number.");
      return;
    }

    const ageNumber = Number(age);

    if (!Number.isInteger(ageNumber) || ageNumber < 1 || ageNumber > 120) {
      alert("Please enter a valid age.");
      return;
    }

    navigate("/common-queue", {
      state: {
        patientName: patientName.trim(),
        phoneNumber: phoneNumber.trim(),
        village: village.trim(),
        age: ageNumber,
        symptoms: symptoms.trim(),
        doctorId: selectedDoctor,
      },
    });
  };

  return (
    <>
      <Navbar />

      <main className="walk-in-page">
        <h1>Walk-in Patient Registration</h1>

        <div className="walk-in-card">
          <label htmlFor="patientName">Patient Name</label>
          <input
            id="patientName"
            type="text"
            placeholder="Enter patient name"
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
          />

          <label htmlFor="phoneNumber">Phone Number</label>
          <input
            id="phoneNumber"
            type="tel"
            maxLength="10"
            placeholder="Enter 10-digit phone number"
            value={phoneNumber}
            onChange={(e) =>
              setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 10))
            }
          />

          <label htmlFor="village">Village</label>
          <input
            id="village"
            type="text"
            placeholder="Enter village"
            value={village}
            onChange={(e) => setVillage(e.target.value)}
          />

          <label htmlFor="age">Age</label>
          <input
            id="age"
            type="number"
            min="1"
            max="120"
            placeholder="Enter age"
            value={age}
            onChange={(e) => setAge(e.target.value)}
          />

          <label htmlFor="symptoms">Symptoms</label>
          <input
            id="symptoms"
            type="text"
            placeholder="Enter symptoms"
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
          />

          <label htmlFor="doctor">Select Doctor</label>
          <select
            id="doctor"
            value={selectedDoctor}
            onChange={(e) => setSelectedDoctor(e.target.value)}
            disabled={loading}
          >
            <option value="">
              {loading ? "Loading doctors..." : "Select Doctor"}
            </option>

            {doctors.map((doctor) => (
              <option key={doctor._id} value={doctor._id}>
                {doctor.doctorName} - {doctor.specialization}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleGenerateToken}
            disabled={loading || doctors.length === 0}
          >
            Generate Token
          </button>
        </div>
      </main>
    </>
  );
}

export default WalkInPatient;
