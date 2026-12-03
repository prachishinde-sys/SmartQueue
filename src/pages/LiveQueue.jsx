
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { Link, useLocation } from "react-router-dom";

function LiveQueue() {
  const location = useLocation();

  const [appointment, setAppointment] = useState(null);
  const [queueData, setQueueData] = useState({
    currentToken: null,
    patientsAhead: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const savedAppointment = (() => {
    try {
      return JSON.parse(localStorage.getItem("appointment") || "null");
    } catch {
      return null;
    }
  })();

  const appointmentId =
    location.state?.appointmentId ||
    savedAppointment?._id ||
    savedAppointment?.id;

  useEffect(() => {
    let isActive = true;

    const fetchLiveQueue = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        if (isActive) {
          setError("Please log in to view the live queue.");
          setLoading(false);
        }
        return;
      }

      if (!appointmentId) {
        if (isActive) {
          setError("Appointment ID not found. Please open your appointment from dashboard.");
          setLoading(false);
        }
        return;
      }

      try {
        const appointmentResponse = await fetch(
          "https://smartqueue-backend-qh1l.onrender.com/api/appointments",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const appointments = await appointmentResponse.json();

        if (!appointmentResponse.ok) {
          throw new Error(
            appointments.message || "Failed to fetch appointment."
          );
        }

        if (!Array.isArray(appointments)) {
          throw new Error("Invalid appointments response.");
        }

        const selectedAppointment = appointments.find(
          (item) =>
            String(item._id || item.id) === String(appointmentId)
        );

        if (!selectedAppointment) {
          throw new Error("Appointment not found. Please open it from your dashboard.");
        }

        const queueResponse = await fetch(
          `https://smartqueue-backend-qh1l.onrender.com/api/appointments/${appointmentId}/live-queue`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const queueResult = await queueResponse.json();

        if (!queueResponse.ok) {
          throw new Error(
            queueResult.message || "Failed to fetch live queue."
          );
        }

        if (isActive) {
          setAppointment(selectedAppointment);
          setQueueData(queueResult);
          setError("");
        }
      } catch (err) {
        if (isActive) {
          console.error("Live Queue error:", err);
          setError(err.message || "Unable to load the queue.");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    fetchLiveQueue();

    const intervalId = setInterval(fetchLiveQueue, 5000);

    return () => {
      isActive = false;
      clearInterval(intervalId);
    };
  }, [appointmentId]);

  const clinic =
    appointment?.clinicId && typeof appointment.clinicId === "object"
      ? appointment.clinicId.clinicName
      : appointment?.clinic || appointment?.clinicName;

  const doctor =
    appointment?.doctorId && typeof appointment.doctorId === "object"
      ? appointment.doctorId.doctorName
      : appointment?.doctor || appointment?.doctorName;

  return (
    <>
      <Navbar />

      <main className="live-queue-page">
        <h1>Live Queue</h1>

        {loading ? (
          <p>Loading appointment...</p>
        ) : error ? (
          <div className="queue-card">
            <p role="alert">{error}</p>
            <Link to="/patient-dashboard">
              <button type="button">Back to Dashboard</button>
            </Link>
          </div>
        ) : appointment ? (
          <div className="queue-card">
            <h3>Your Appointment</h3>

            <p>Patient Name: {appointment.patientName || "Not available"}</p>
            <p>Phone Number: {appointment.phoneNumber || "Not available"}</p>
            <p>🏥 {clinic || "Clinic details unavailable"}</p>
            <p>👨‍⚕️ {doctor || "Doctor details unavailable"}</p>

            <h3>Your Token</h3>
            <strong>{appointment.token || "Not assigned"}</strong>

            <p>
              Current Token: {queueData.currentToken || "No active token"}
            </p>

            <p>Patients Ahead: {queueData.patientsAhead}</p>

            <p>Status: {appointment.status || "Waiting"}</p>

            <p>📅 Appointment Date: {appointment.selectedDate || "Not available"}</p>
            <p>⏰ Appointment Time: {appointment.selectedTime || "Not available"}</p>

            <Link to="/patient-dashboard">
              <button type="button">Back to Dashboard</button>
            </Link>
          </div>
        ) : (
          <p>No appointment found.</p>
        )}
      </main>
    </>
  );
}

export default LiveQueue;
