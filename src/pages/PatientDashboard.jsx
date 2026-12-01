
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function PatientDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    if (!token || !user) {
      navigate("/login");
      return;
    }

    const fetchAppointments = async () => {
      try {
        const response = await fetch(
          "https://smartqueue-backend-qh1l.onrender.com/api/appointments",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load appointments"
          );
        }

        setAppointments(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [navigate]);

  const handleCancelAppointment = async (appointmentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    const token = localStorage.getItem("token");

    try {
      const response = await fetch(
        `https://smartqueue-backend-qh1l.onrender.com/api/appointments/${appointmentId}/cancel`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to cancel appointment"
        );
      }

      setAppointments((previousAppointments) =>
        previousAppointments.map((appointment) =>
          appointment._id === appointmentId
            ? { ...appointment, status: "Cancelled" }
            : appointment
        )
      );

      alert("Appointment cancelled successfully!");
    } catch (err) {
      alert(err.message || "Unable to cancel appointment");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("appointment");
    navigate("/login");
  };

  return (
    <>
      <Navbar />

      <main className="patient-dashboard">
        <h1>Patient Dashboard</h1>

        {loading ? (
          <div className="dashboard-card">
            <p>Loading appointments...</p>
          </div>
        ) : error ? (
          <div className="dashboard-card">
            <p role="alert">{error}</p>
          </div>
        ) : appointments.length > 0 ? (
          <section className="appointments-section">
            <h2>My Appointments</h2>

            <div className="appointments-list">
              {appointments.map((appointment) => {
                console.log("Clinic Data:", appointment.clinicId);
                console.log("Doctor Data:", appointment.doctorId);
                const clinic =
                  appointment.clinicId &&
                  typeof appointment.clinicId === "object"
                    ? appointment.clinicId
                    : null;

                const doctor =
                  appointment.doctorId &&
                  typeof appointment.doctorId === "object"
                    ? appointment.doctorId
                    : null;

                const status = (
                  appointment.status || "Unknown"
                ).toLowerCase().replace(/\s+/g, "-");

                return (
                  <div
                    className="dashboard-card"
                    key={appointment._id}
                  >
                    <h3>Appointment Details</h3>

                    <p>
                      🏥{" "}
                      {clinic?.clinicName ||
                        "Clinic details unavailable"}
                    </p>

                    <p>
                      📍 {clinic?.location || "Location unavailable"}
                    </p>

                    <p>
                      👨‍⚕️{" "}
                      {doctor?.doctorName ||
                        "Doctor details unavailable"}
                    </p>

                    <p>
                      🩺 {doctor?.specialization || "Not available"}
                    </p>

                    <p>
                      📅 Appointment Date:{" "}
                      {appointment.selectedDate || "Not available"}
                    </p>

                    <p>
                      ⏰ Appointment Time:{" "}
                      {appointment.selectedTime || "Not available"}
                    </p>

                    <p>
                      🎟️ Token: {appointment.token || "Not assigned"}
                    </p>

                    <div
                      className={`appointment-status status-${status}`}
                    >
                      <strong>Status:</strong>{" "}
                      {appointment.status || "Unknown"}
                    </div>

                    <div className="dashboard-actions">
                      {appointment.status === "Waiting" && (
                        <>
                        
                   <Link
                     className="live-queue-button"
                     to="/live-queue"
                     state={{
                     selectedDate: appointment.selectedDate,
                     selectedTime: appointment.selectedTime,
                     clinicId: clinic?._id,
                     doctorId: doctor?._id,
                     appointmentId: appointment._id,
                     status: appointment.status,
                    }}
                  >
                    View Live Queue
                  </Link>


                          <button
                            type="button"
                            onClick={() =>
                              handleCancelAppointment(appointment._id)
                            }
                          >
                            Cancel Appointment
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ) : (
          <div className="dashboard-card">
            <h2>No Appointments Found</h2>
            <p>You have not booked any appointments yet.</p>
          </div>
        )}

        <div className="dashboard-actions">
          <button
            type="button"
            onClick={() => navigate("/clinics")}
          >
            Book New Appointment
          </button>

          <button type="button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </main>
    </>
  );
}

export default PatientDashboard;
