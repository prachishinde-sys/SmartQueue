
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "./DoctorDashboard.css";

function DoctorDashboard() {
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [callingNext, setCallingNext] = useState(false);
  const [error, setError] = useState("");

  const getId = (value) => {
    if (!value) return "";
    return String(
      typeof value === "object" ? value._id || value.id || "" : value
    );
  };

  const getTokenNumber = (token) => {
    const match = String(token || "").match(/^A(\d+)$/i);
    return match ? Number(match[1]) : Infinity;
  };

  const getToday = () => {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());

    const values = {};
    parts.forEach(({ type, value }) => {
      values[type] = value;
    });

    return `${values.year}-${values.month}-${values.day}`;
  };

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const savedUser = JSON.parse(localStorage.getItem("user") || "null");

      if (!token || !savedUser) {
        navigate("/login");
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [doctorResponse, appointmentResponse] = await Promise.all([
        fetch("https://smartqueue-backend-qh1l.onrender.com/api/doctors", { headers }),
        fetch("https://smartqueue-backend-qh1l.onrender.com/api/appointments", { headers }),
      ]);

      const doctorData = await doctorResponse.json();
      const appointmentData = await appointmentResponse.json();

      if (!doctorResponse.ok) {
        throw new Error(doctorData.message || "Failed to fetch doctors.");
      }

      if (!appointmentResponse.ok) {
        throw new Error(
          appointmentData.message || "Failed to fetch appointments."
        );
      }

      if (!Array.isArray(doctorData) || !Array.isArray(appointmentData)) {
        throw new Error("Invalid API response.");
      }

      const selectedDoctor = doctorData.find(
        (item) => String(item._id) === getId(savedUser.doctorId)
      );

      if (!selectedDoctor) {
        throw new Error("Doctor account is not linked to a doctor record.");
      }

      setDoctor(selectedDoctor);
      setAppointments(appointmentData);
    } catch (err) {
      console.error("Doctor Dashboard error:", err);
      setError(err.message || "Unable to load Doctor Dashboard.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const today = getToday();
  console.log("Today:", today);
  
  

  const doctorAllAppointments = appointments.filter(
  (appointment) =>
    getId(appointment.doctorId) === getId(doctor?._id)
);

  const doctorAppointments = doctorAllAppointments.filter(
  (appointment) =>
    appointment.selectedDate === today &&
    !["Cancelled", "Completed"].includes(appointment.status)
);

  const upcomingAppointments = doctorAllAppointments
  .filter(
    (appointment) =>
      appointment.selectedDate > today &&
      !["Cancelled", "Completed"].includes(appointment.status)
  )
  .sort((a, b) => {
    const dateCompare = a.selectedDate.localeCompare(b.selectedDate);
    return dateCompare || getTokenNumber(a.token) - getTokenNumber(b.token);
  });

  const waitingPatients = doctorAppointments
  

  .filter(
    (appointment) => appointment.status === "Waiting"
  )
  .sort(
    (a, b) => getTokenNumber(a.token) - getTokenNumber(b.token)
  );


  const currentPatient = doctorAppointments.find(
    (appointment) => appointment.status === "In Consultation"
  );

  const handleCallNextPatient = async () => {
    if (!doctor?._id) {
      window.alert("Doctor details are not loaded yet.");
      return;
    }

    if (callingNext) return;

    if (currentPatient) {
      window.alert("Please complete the current consultation first.");
      return;
    }

    if (waitingPatients.length === 0) {
      window.alert("No waiting patients.");
      return;
    }

    const nextPatient = waitingPatients[0];
    setCallingNext(true);

    try {
      const response = await fetch(
        `https://smartqueue-backend-qh1l.onrender.com/api/appointments/${nextPatient._id}/call-next`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to call next patient.");
      }

      navigate("/current-patient", {
        state: {
          appointmentId: nextPatient._id,
          doctorId: getId(nextPatient.doctorId),
        },
      });
    } catch (err) {
      console.error("Call next error:", err);
      window.alert(err.message || "Failed to call next patient.");
      await loadDashboard();
    } finally {
      setCallingNext(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="doctor-dashboard">
        <h1>Doctor Dashboard</h1>

        {loading ? (
          <p>Loading dashboard...</p>
        ) : error ? (
          <div className="doctor-dashboard-card">
            <p role="alert">{error}</p>
            <button type="button" onClick={loadDashboard}>
              Retry
            </button>
          </div>
        ) : (
          <div className="doctor-dashboard-card">
            <h2>{doctor?.doctorName}</h2>
            <p>Specialization: {doctor?.specialization || "Not available"}</p>
            <p>
              Current Queue: {currentPatient?.token || "No Active Patient"}
            </p>
            {currentPatient && (
          <button
            type="button"
            onClick={() =>
            navigate("/current-patient", {
            state: {
           appointmentId: currentPatient._id,
           doctorId: getId(currentPatient.doctorId),
          },
        })
       }
        >
           View Current Patient
        </button>
)}

            <p>Patients Waiting: {waitingPatients.length}</p>
            <h3>Upcoming Appointments</h3>

        {upcomingAppointments.length === 0 ? (
        <p>No upcoming appointments.</p>
        ) : (
      upcomingAppointments.map((appointment) => (
       <div className="upcoming-appointment-card" key={appointment._id}>
       <p>
        Patient Name: {appointment.userId?.name || appointment.patientName || "Not available"}
       </p>
      <p>Token: {appointment.token}</p>
      <p>Date: {appointment.selectedDate}</p>
      <p>Time: {appointment.selectedTime}</p>
       <p> Status: <span className="appointment-status">
       {appointment.status}
      </span>
      </p>
    </div>
  ))
)}

            <button
              type="button"
              onClick={handleCallNextPatient}
              disabled={!doctor || callingNext || !!currentPatient}
            >
              {callingNext ? "Calling..." : "Call Next Patient"}
            </button>

            <button type="button" onClick={loadDashboard}>
              Refresh Dashboard
            </button>
          </div>
        )}
      </main>
    </>
  );
}

export default DoctorDashboard;
