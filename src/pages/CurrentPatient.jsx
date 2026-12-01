import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function CurrentPatient() {
  const location = useLocation();
  const navigate = useNavigate();

  const appointmentId = location.state?.appointmentId;
  console.log("Appointment ID:", appointmentId);
  const doctorId = location.state?.doctorId;

  const [appointment, setAppointment] = useState(null);
  const [doctor, setDoctor] = useState(null);

  // Fetch appointment details
      
     useEffect(() => {
  if (!appointmentId) return;

  const fetchAppointment = async () => {
    try {
      const response = await fetch(
        `https://smartqueue-backend-qh1l.onrender.com/api/appointments/${appointmentId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load appointment."
        );
      }

      setAppointment(data);
    } catch (error) {
      console.error("Error fetching appointment:", error);
      alert(error.message || "Unable to load appointment.");
    }
  };

  fetchAppointment();
}, [appointmentId]);

  // Fetch doctor details
  useEffect(() => {
    if (!doctorId) {
      return;
    }

      fetch("https://smartqueue-backend-qh1l.onrender.com/api/doctors", {
            headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
})
      .then((response) => response.json())
      .then((data) => {
        const selectedDoctor = data.find(
          (item) => String(item._id) === String(doctorId)
        );

        setDoctor(selectedDoctor);
      })
      .catch((error) => {
        console.error("Error fetching doctor:", error);
      });
  }, [doctorId]);

  // Complete appointment
  const handleCompleteAppointment = async () => {
    if (!appointmentId) {
      alert("Appointment ID not found");
      return;
    }

    try {
      const response = await fetch(
        "https://smartqueue-backend-qh1l.onrender.com/api/appointments/" +
          appointmentId +
          "/complete",
        {
            method: "PUT",
            headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert("Appointment completed successfully!");
        navigate("/common-queue", {
        state: { doctorId },
      });
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error("Error completing appointment:", error);
      alert("Failed to complete appointment");
    }
  };

  return (
    <>
      <Navbar />

      <main className="current-patient-page">
        <h1>Current Patient</h1>

        <div className="current-patient-card">
          <h2>
            Token {appointment?.token || "No Token"}
          </h2>

          <p>
            <strong>Patient Name:</strong>{" "}
            {appointment?.patientName ||
            appointment?.userId?.name ||
            "Patient not found"}
          </p>

          <p>
            <strong>Phone Number:</strong>{" "}
             {appointment?.phoneNumber ||
              appointment?.userId?.phoneNumber ||
              "Not Available"}
          </p>

          <p>
            <strong>Doctor:</strong>{" "}
             {doctor?.name || doctor?.doctorName || "Doctor not found"}
          </p>

           <p>
              <strong>Type:</strong>{" "}
               {appointment?.userId ? "Booked Appointment" : "Walk-in Patient"}
            </p>

          <p>
            <strong>Status:</strong>{" "}
            {appointment?.status || "Loading..."}
          </p>

          <div className="current-patient-actions">
            <Link
              to="/common-queue"
              state={{
                doctorId,
              }}
            >
              <button>Back to Queue</button>
            </Link>

            <button onClick={handleCompleteAppointment}>
              Complete Appointment
            </button>
          </div>
        </div>
      </main>
    </>
  );
}

export default CurrentPatient;