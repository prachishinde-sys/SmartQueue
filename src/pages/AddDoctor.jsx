
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";

function AddDoctor() {
  const [doctorName, setDoctorName] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [experience, setExperience] = useState("");
  const [selectedClinic, setSelectedClinic] = useState("");
  const [clinics, setClinics] = useState([]);

  // Fetch clinics from backend
  useEffect(() => {
    const token = localStorage.getItem("token");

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
        setClinics(data);
      })
      .catch((error) => {
        console.error("Error fetching clinics:", error);
      });
  }, []);

  // Add doctor to backend
  const handleAddDoctor = async (e) => {
    e.preventDefault();

    if (
      !doctorName.trim() ||
      !specialization.trim() ||
      !experience.trim() ||
      !selectedClinic
    ) {
      alert("Please fill all fields");
      return;
    }

    try {
      const response = await fetch(
        "https://smartqueue-backend-qh1l.onrender.com/api/doctors",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({
            doctorName: doctorName.trim(),
            specialization: specialization.trim(),
            experience: experience.trim(),
            clinicId: selectedClinic,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert("Doctor added successfully!");

        setDoctorName("");
        setSpecialization("");
        setExperience("");
        setSelectedClinic("");
      } else {
        alert(data.message || "Failed to add doctor");
      }
    } catch (error) {
      console.error("Error adding doctor:", error);
      alert("Failed to add doctor. Please try again.");
    }
  };

  return (
    <>
      <Navbar />

      <main className="add-doctor-page">
        <div className="add-doctor-heading">
          <h1>Add New Doctor</h1>
          <p>Add a doctor and assign them to a clinic.</p>
        </div>

        <div className="add-doctor-card">
          <form
            className="add-doctor-form"
            onSubmit={handleAddDoctor}
          >
            <div className="add-doctor-field">
              <label htmlFor="doctorName">Doctor Name</label>
              <input
                id="doctorName"
                type="text"
                placeholder="e.g. Dr. Amit Patil"
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                required
              />
            </div>

            <div className="add-doctor-field">
              <label htmlFor="specialization">
                Specialization
              </label>
              <input
                id="specialization"
                type="text"
                placeholder="e.g. Cardiologist"
                value={specialization}
                onChange={(e) =>
                  setSpecialization(e.target.value)
                }
                required
              />
            </div>

            <div className="add-doctor-field">
              <label htmlFor="experience">Experience</label>
              <input
                id="experience"
                type="text"
                placeholder="e.g. 3 years"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                required
              />
            </div>

            <div className="add-doctor-field">
              <label htmlFor="clinic">Select Clinic</label>
              <select
                id="clinic"
                value={selectedClinic}
                onChange={(e) =>
                  setSelectedClinic(e.target.value)
                }
                required
              >
                <option value="">Choose a clinic</option>

                {clinics.map((clinic) => (
                  <option key={clinic._id} value={clinic._id}>
                    {clinic.clinicName}
                  </option>
                ))}
              </select>
            </div>

            <button
              className="add-doctor-submit"
              type="submit"
            >
              + Add Doctor
            </button>
          </form>
        </div>
      </main>
    </>
  );
}

export default AddDoctor;
