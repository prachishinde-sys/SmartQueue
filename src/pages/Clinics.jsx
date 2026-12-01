
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";

function Clinics() {
  const location = useLocation();

  // Patient Information Form मधील माहिती
  const patientInfo = location.state?.patientInfo || {};

  console.log("Clinics Patient Info:", patientInfo);
  console.log("Clinics Location State:", location.state);


  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchClinics = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("Please login to view clinics.");
          return;
        }

        const response = await fetch(
          "https://smartqueue-backend-qh1l.onrender.com/api/clinics",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          setError(
            data.message || "Unable to load clinics. Please login again."
          );
          return;
        }

        if (!Array.isArray(data)) {
          setError("Invalid clinics response from server.");
          return;
        }

        setClinics(data);
      } catch (err) {
        console.error("Error fetching clinics:", err);
        setError("Server connection failed. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchClinics();
  }, []);

  return (
    <>
      <Navbar />

      <main className="clinics-page">
        <h1>Find a Clinic</h1>
        <p>Choose a clinic and book your appointment easily.</p>

        {loading ? (
          <p>Loading clinics...</p>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : clinics.length === 0 ? (
          <p>No clinics available.</p>
        ) : (
          clinics.map((clinic) => (
            <div className="clinic-card" key={clinic._id}>
              <h2>{clinic.clinicName}</h2>

              <p>📍 {clinic.location || "Location unavailable"}</p>

              <Link
                to="/clinic-details"
                state={{
                  clinicId: clinic._id,
                  patientInfo,
                }}
              >
                <button type="button">View Clinic</button>
              </Link>
            </div>
          ))
        )}
      </main>
    </>
  );
}

export default Clinics;
