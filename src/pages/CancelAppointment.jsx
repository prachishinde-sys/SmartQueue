import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function CancelAppointment() {
  
  const navigate = useNavigate();

  const handleCancel = async () => {
  const appointment = JSON.parse(
    localStorage.getItem("appointment")
  );

  if (!appointment?.appointmentId) {
    alert("Appointment not found");
    return;
  }

  try {
    const response = await fetch(
      `https://smartqueue-backend-qh1l.onrender.com/api/appointments/${appointment.appointmentId}`,
       {
           method: "DELETE",
           headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    const data = await response.json();

    if (response.ok) {
      localStorage.removeItem("appointment");
      alert("Appointment cancelled successfully!");
      navigate("/patient-dashboard");
    } else {
      alert(data.message);
    }
  } catch (error) {
    console.error("Error cancelling appointment:", error);
    alert("Failed to cancel appointment");
  }
};
  return (
    <>
      <Navbar />

      <main className="cancel-appointment-page">
        <h1>Cancel Appointment</h1>

        <div className="cancel-card">
          <h2>Are you sure?</h2>

          <p>
            Do you really want to cancel your appointment with Dr. Rahul Patil?
          </p>

          <div className="cancel-actions">
            <Link to="/live-queue">
              <button>Keep Appointment</button>
            </Link>

            <button onClick={handleCancel}>Cancel Appointment</button>
          </div>
        </div>
      </main>
    </>
  );
}

export default CancelAppointment;