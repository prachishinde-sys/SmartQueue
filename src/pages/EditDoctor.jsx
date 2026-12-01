
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

function EditDoctor() {
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [doctorName, setDoctorName] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [experience, setExperience] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch doctors from backend
  useEffect(() => {
    const token = localStorage.getItem("token");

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
        setDoctors(data);
      })
      .catch((error) => {
        console.error("Error fetching doctors:", error);
        alert("Could not load doctors");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Select doctor to edit
  const handleDoctorSelect = (e) => {
    const id = e.target.value;
    setDoctorId(id);

    const selectedDoctor = doctors.find(
      (item) => item._id === id
    );

    setDoctorName(selectedDoctor?.doctorName || "");
    setSpecialization(selectedDoctor?.specialization || "");
    setExperience(selectedDoctor?.experience || "");
  };

  // Save changes
  const handleSaveChanges = async (e) => {
    e.preventDefault();

    if (!doctorId) {
      alert("Please select a doctor");
      return;
    }

    if (
      !doctorName.trim() ||
      !specialization.trim() ||
      !experience.trim()
    ) {
      alert("Please fill all fields");
      return;
    }

    try {
      const response = await fetch(
        `https://smartqueue-backend-qh1l.onrender.com/api/doctors/${doctorId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({
            doctorName: doctorName.trim(),
            specialization: specialization.trim(),
            experience: experience.trim(),
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert("Doctor updated successfully!");
        setDoctors((previousDoctors) =>
          previousDoctors.map((item) =>
            item._id === doctorId
              ? {
                  ...item,
                  doctorName: doctorName.trim(),
                  specialization: specialization.trim(),
                  experience: experience.trim(),
                }
              : item
          )
        );
      } else {
        alert(data.message || "Failed to update doctor");
      }
    } catch (error) {
      console.error("Error updating doctor:", error);
      alert("Failed to update doctor");
    }
  };

  return (
    <>
      <Navbar />

      <main className="edit-doctor-page">
        <div className="edit-doctor-heading">
          <h1>Edit Doctor</h1>
          <p>Update doctor details below.</p>
        </div>

        <div className="edit-doctor-card">
          {loading ? (
            <p>Loading doctors...</p>
          ) : (
            <form onSubmit={handleSaveChanges}>
              <div className="edit-doctor-field">
                <label htmlFor="doctorSelect">
                  Select Doctor
                </label>

                <select
                  id="doctorSelect"
                  value={doctorId}
                  onChange={handleDoctorSelect}
                  required
                >
                  <option value="">Choose a doctor</option>

                  {doctors.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.doctorName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="edit-doctor-field">
                <label htmlFor="doctorName">Doctor Name</label>
                <input
                  id="doctorName"
                  type="text"
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  required
                />
              </div>

              <div className="edit-doctor-field">
                <label htmlFor="specialization">
                  Specialization
                </label>
                <input
                  id="specialization"
                  type="text"
                  value={specialization}
                  onChange={(e) =>
                    setSpecialization(e.target.value)
                  }
                  required
                />
              </div>

              <div className="edit-doctor-field">
                <label htmlFor="experience">Experience</label>
                <input
                  id="experience"
                  type="text"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  required
                />
              </div>

              <div className="edit-doctor-actions">
                <Link to="/manage-clinic" className="edit-cancel-link">
                  Cancel
                </Link>

                <button type="submit">
                  Save Changes
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </>
  );
}

export default EditDoctor;
