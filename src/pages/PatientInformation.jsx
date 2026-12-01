
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "./PatientInformation.css";

function PatientInformation() {
  const navigate = useNavigate();

  const [patientName, setPatientName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [village, setVillage] = useState("");
  const [age, setAge] = useState("");
  const [symptoms, setSymptoms] = useState("");

  const handleContinue = (e) => {
    e.preventDefault();

    if (
      !patientName.trim() ||
      !phoneNumber.trim() ||
      !village.trim() ||
      !age.trim() ||
      !symptoms.trim()
    ) {
      alert("Please fill all fields");
      return;
    }

    if (!/^[0-9]{10}$/.test(phoneNumber)) {
      alert("Please enter a valid 10-digit mobile number");
      return;
    }

    const patientInfo = {
      patientName: patientName.trim(),
      phoneNumber: phoneNumber.trim(),
      village: village.trim(),
      age: age,
      symptoms: symptoms.trim(),
    };

    localStorage.setItem(
      "patientInfo",
      JSON.stringify(patientInfo)
    );

    navigate("/clinics", {
      state: {
        patientInfo,
      },
    });
  };

  return (
    <>
      <Navbar />

      <main className="patient-info-page">
        <div className="patient-info-container">
          <h1>Patient Information</h1>

          <p>
            Enter patient details before booking an appointment.
          </p>

          <form
            onSubmit={handleContinue}
            className="patient-info-form"
          >
            <div>
              <label>Patient Name</label>
              <input
                type="text"
                placeholder="Enter full name"
                value={patientName}
                onChange={(e) =>
                  setPatientName(e.target.value)
                }
              />
            </div>

            <div>
              <label>Mobile Number</label>
              <input
                type="tel"
                placeholder="Enter 10-digit mobile number"
                value={phoneNumber}
                onChange={(e) =>
                  setPhoneNumber(e.target.value)
                }
              />
            </div>

            <div>
              <label>Village</label>
              <input
                type="text"
                placeholder="Enter village name"
                value={village}
                onChange={(e) =>
                  setVillage(e.target.value)
                }
              />
            </div>

            <div>
              <label>Age</label>
              <input
                type="number"
                min="1"
                max="120"
                placeholder="Enter age"
                value={age}
                onChange={(e) =>
                  setAge(e.target.value)
                }
              />
            </div>

            <div>
              <label>Symptoms / Health Problem</label>
              <textarea
                placeholder="Describe your health problem..."
                value={symptoms}
                onChange={(e) =>
                  setSymptoms(e.target.value)
                }
              />
            </div>

            <div className="medical-note">
              BP and Temperature will be recorded by clinic staff.
            </div>

            <button type="submit">
              Continue to Select Clinic →
            </button>
          </form>
        </div>
      </main>
    </>
  );
}

export default PatientInformation;
