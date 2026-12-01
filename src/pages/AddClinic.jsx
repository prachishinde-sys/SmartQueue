
import { useState } from "react";
import Navbar from "../components/Navbar";

function AddClinic() {
  const [clinicName, setClinicName] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAddClinic = async (e) => {
    e.preventDefault();

    if (!clinicName.trim() || !location.trim()) {
      alert("Please fill all fields");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("https://smartqueue-backend-qh1l.onrender.com/api/clinics", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          clinicName: clinicName.trim(),
          location: location.trim(),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Clinic added successfully!");
        setClinicName("");
        setLocation("");
      } else {
        alert(data.message || "Failed to add clinic");
      }
    } catch (error) {
      console.error("Error adding clinic:", error);
      alert("Failed to add clinic");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="add-clinic-page">
        <div className="add-clinic-header">
          <span className="add-clinic-badge">ADMIN PANEL</span>
          <h1>Add Clinic / Hospital</h1>
          <p>
            Register a new healthcare facility to SmartQueue.
          </p>
        </div>

        <section className="add-clinic-card">
          <div className="add-clinic-card-header">
            <div className="add-clinic-icon">✚</div>
            <div>
              <h2>Clinic Details</h2>
              <p>Enter the information below</p>
            </div>
          </div>

          <form onSubmit={handleAddClinic} className="add-clinic-form">
            <div className="add-clinic-field">
              <label htmlFor="clinicName">
                Clinic / Hospital Name
              </label>
              <input
                id="clinicName"
                type="text"
                placeholder="e.g. Sunrise Hospital"
                value={clinicName}
                onChange={(e) => setClinicName(e.target.value)}
                required
              />
            </div>

            <div className="add-clinic-field">
              <label htmlFor="clinicLocation">Location</label>
              <input
                id="clinicLocation"
                type="text"
                placeholder="e.g. Kolhapur, Maharashtra"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="add-clinic-submit"
              disabled={loading}
            >
              {loading ? "Adding Clinic..." : "+ Add Clinic"}
            </button>
          </form>
        </section>
      </main>
    </>
  );
}

export default AddClinic;
