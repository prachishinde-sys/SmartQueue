
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

function ManageClinic() {
  const [clinics, setClinics] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [activeClinic, setActiveClinic] = useState(null);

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
      });
  }, []);

  return (
    <>
      <Navbar />

      <main className="manage-clinic-page">
        <div className="manage-clinic-header">
          <div>
            <h1>Manage Clinics</h1>
            <p>Manage your clinics and their doctors.</p>
          </div>

          <Link to="/add-clinic" className="add-clinic-link">
            + Add Clinic
          </Link>
        </div>

        <div className="manage-clinic-grid">
          {clinics.map((clinic) => {
            const clinicDoctors = doctors.filter(
              (doctor) =>
                String(
                  doctor.clinicId?._id || doctor.clinicId
                ) === String(clinic._id)
            );

            return (
              <div
                className="manage-clinic-card"
                key={clinic._id}
              >
                <div className="clinic-card-header">
                  <div className="clinic-icon">🏥</div>
                  <span className="clinic-status">Clinic</span>
                </div>

                <h2>{clinic.clinicName}</h2>

                <p className="clinic-location">
                  📍 {clinic.location}
                </p>

                <div className="clinic-doctor-count">
                  <span>Total Doctors</span>
                  <strong>{clinicDoctors.length}</strong>
                </div>

                <div className="clinic-doctor-list">
                  {clinicDoctors.length > 0 ? (
                    clinicDoctors.map((doctor) => (
                      <div
                        className="clinic-doctor"
                        key={doctor._id}
                      >
                        <p>
                          👨‍⚕️ {doctor.doctorName}
                        </p>
                        <span>
                          {doctor.specialization}
                        </span>
                        <span>
                          Experience: {doctor.experience}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="no-doctors">
                      No doctors assigned to this clinic.
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  className="manage-button"
                  onClick={() =>
                    setActiveClinic(
                      activeClinic === clinic._id
                        ? null
                        : clinic._id
                    )
                  }
                >
                  {activeClinic === clinic._id
                    ? "Close ▲"
                    : "Manage ⚙"}
                </button>

                {activeClinic === clinic._id && (
                  <div className="manage-clinic-actions">
                    <Link to="/edit-doctor">
                      <button type="button">
                        Edit Doctor
                      </button>
                    </Link>

                    <Link to="/remove-doctor">
                      <button type="button">
                        Remove Doctor
                      </button>
                    </Link>

                    <Link to="/remove-clinic">
                      <button type="button">
                        Remove Clinic
                      </button>
                    </Link>

                    <Link to="/add-doctor">
                      <button type="button">
                        Add Doctor
                      </button>
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </>
  );
}

export default ManageClinic;
