
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function RemoveClinic() {
  const navigate = useNavigate();

  const [clinics, setClinics] = useState([]);
  const [clinicId, setClinicId] = useState("");
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState(false);

  const selectedClinic = clinics.find(
    (item) => item._id === clinicId
  );

  // Fetch clinics from backend
  useEffect(() => {
    fetch("https://smartqueue-backend-qh1l.onrender.com/api/clinics", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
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
        alert("Could not load clinics");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Remove selected clinic
  const handleRemoveClinic = async () => {
    if (!selectedClinic) {
      alert("Please select a clinic");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to remove "${selectedClinic.clinicName}"? This action may not be reversible.`
    );

    if (!confirmed) return;

    setRemoving(true);

    try {
      const response = await fetch(
        `https://smartqueue-backend-qh1l.onrender.com/api/clinics/${selectedClinic._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert("Clinic removed successfully!");
        navigate("/manage-clinic");
      } else {
        alert(data.message || "Failed to remove clinic");
      }
    } catch (error) {
      console.error("Error removing clinic:", error);
      alert("Failed to remove clinic");
    } finally {
      setRemoving(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="remove-clinic-page">
        <div className="remove-clinic-heading">
          <h1>Remove Clinic</h1>
          <p>Select the clinic you want to remove.</p>
        </div>

        <div className="remove-clinic-card">
          {loading ? (
            <p>Loading clinics...</p>
          ) : clinics.length === 0 ? (
            <p>No clinics found.</p>
          ) : (
            <>
              <div className="remove-clinic-field">
                <label htmlFor="clinicSelect">
                  Select Clinic
                </label>

                <select
                  id="clinicSelect"
                  value={clinicId}
                  onChange={(e) => setClinicId(e.target.value)}
                >
                  <option value="">Choose a clinic</option>

                  {clinics.map((clinic) => (
                    <option key={clinic._id} value={clinic._id}>
                      {clinic.clinicName}
                    </option>
                  ))}
                </select>
              </div>

              {selectedClinic && (
                <div className="remove-clinic-details">
                  <div className="remove-clinic-icon">🏥</div>
                  <h2>{selectedClinic.clinicName}</h2>
                  <p>📍 {selectedClinic.location}</p>
                  <p className="remove-clinic-warning">
                    Please verify the selected clinic before deleting.
                  </p>
                </div>
              )}

              <div className="remove-clinic-actions">
                <Link
                  to="/manage-clinic"
                  className="remove-clinic-cancel"
                >
                  Cancel
                </Link>

                <button
                  type="button"
                  onClick={handleRemoveClinic}
                  disabled={!selectedClinic || removing}
                >
                  {removing ? "Removing..." : "Remove Clinic"}
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </>
  );
}

export default RemoveClinic;
