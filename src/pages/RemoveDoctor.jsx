
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function RemoveDoctor() {
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState(false);

  const selectedDoctor = doctors.find(
    (item) => item._id === doctorId
  );

  // Fetch doctors from backend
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

  // Remove selected doctor
  const handleRemoveDoctor = async () => {
    if (!selectedDoctor) {
      alert("Please select a doctor");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to remove ${selectedDoctor.doctorName}?`
    );

    if (!confirmed) return;

    setRemoving(true);

    try {
      const response = await fetch(
        `https://smartqueue-backend-qh1l.onrender.com/api/doctors/${selectedDoctor._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert("Doctor removed successfully!");
        navigate("/manage-clinic");
      } else {
        alert(data.message || "Failed to remove doctor");
      }
    } catch (error) {
      console.error("Error removing doctor:", error);
      alert("Failed to remove doctor");
    } finally {
      setRemoving(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="remove-doctor-page">
        <div className="remove-doctor-heading">
          <h1>Remove Doctor</h1>
          <p>Select the doctor you want to remove from SmartQueue.</p>
        </div>

        <div className="remove-doctor-card">
          {loading ? (
            <p>Loading doctors...</p>
          ) : doctors.length === 0 ? (
            <p>No doctors found.</p>
          ) : (
            <>
              <div className="remove-doctor-field">
                <label htmlFor="doctorSelect">Select Doctor</label>

                <select
                  id="doctorSelect"
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                >
                  <option value="">Choose a doctor</option>

                  {doctors.map((doctor) => (
                    <option key={doctor._id} value={doctor._id}>
                      {doctor.doctorName}
                    </option>
                  ))}
                </select>
              </div>

              {selectedDoctor && (
                <div className="remove-doctor-details">
                  <h2>{selectedDoctor.doctorName}</h2>
                  <p>{selectedDoctor.specialization}</p>
                  <p>
                    Experience: {selectedDoctor.experience}
                  </p>
                  <p className="remove-doctor-warning">
                    Are you sure you want to remove this doctor?
                  </p>
                </div>
              )}

              <div className="remove-doctor-actions">
                <Link
                  to="/manage-clinic"
                  className="remove-doctor-cancel"
                >
                  Cancel
                </Link>

                <button
                  type="button"
                  onClick={handleRemoveDoctor}
                  disabled={!selectedDoctor || removing}
                >
                  {removing ? "Removing..." : "Remove Doctor"}
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </>
  );
}

export default RemoveDoctor;
