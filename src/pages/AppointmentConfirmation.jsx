
import { Link, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";

function AppointmentConfirmation() {
  const location = useLocation();

  const selectedDate = location.state?.selectedDate;
  const selectedTime = location.state?.selectedTime;
  const clinicId = location.state?.clinicId;
  const doctorId = location.state?.doctorId;

  const patientInfo =
    location.state?.patientInfo ||
    JSON.parse(localStorage.getItem("patientInfo") || "{}");

  const [clinic, setClinic] = useState(null);
  const [doctor, setDoctor] = useState(null);
  const [appointment, setAppointment] = useState(null);
  const [error, setError] = useState("");

  const appointmentSaved = useRef(false);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please log in to book an appointment.");
      return;
    }

    Promise.all([
      fetch("https://smartqueue-backend-qh1l.onrender.com/api/clinics", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }),

      fetch("https://smartqueue-backend-qh1l.onrender.com/api/doctors", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }),
    ])
      .then(async ([clinicResponse, doctorResponse]) => {
        if (!clinicResponse.ok || !doctorResponse.ok) {
          throw new Error(
            "Unable to load clinic or doctor details."
          );
        }

        const clinics = await clinicResponse.json();
        const doctors = await doctorResponse.json();

        const selectedClinic = clinics.find(
          (item) => item._id === clinicId
        );

        const selectedDoctor = doctors.find(
          (item) => item._id === doctorId
        );

        if (!selectedClinic || !selectedDoctor) {
          throw new Error("Clinic or doctor not found.");
        }

        setClinic(selectedClinic);
        setDoctor(selectedDoctor);
      })
      .catch((err) => {
        console.error("Error loading details:", err);
        setError(err.message);
      });
  }, [clinicId, doctorId]);

  useEffect(() => {
    if (!clinic || !doctor || appointmentSaved.current) {
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please log in again.");
      return;
    }

    if (
      !patientInfo.patientName ||
      !patientInfo.phoneNumber ||
      !patientInfo.village ||
      !patientInfo.age ||
      !patientInfo.symptoms
    ) {
      setError("Patient information is missing. Please book again.");
      return;
    }

    if (!selectedDate || !selectedTime || !clinicId || !doctorId) {
      setError("Appointment details are missing. Please book again.");
      return;
    }

    appointmentSaved.current = true;

    const appointmentPayload = {
      clinicId,
      doctorId,
      selectedDate,
      selectedTime,
      patientName: patientInfo.patientName,
      phoneNumber: patientInfo.phoneNumber,
      village: patientInfo.village,
      age: Number(patientInfo.age),
      symptoms: patientInfo.symptoms,
      status: "Waiting",
    };

    console.log("Appointment Payload:", appointmentPayload);

    fetch("https://smartqueue-backend-qh1l.onrender.com/api/appointments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(appointmentPayload),
    })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to book appointment."
          );
        }

        if (!data.appointment) {
          throw new Error("Appointment details were not returned.");
        }

        return data.appointment;
      })
      .then((savedAppointment) => {
        const appointmentData = {
          ...savedAppointment,
          appointmentId: savedAppointment._id,
          clinic: clinic.clinicName,
          doctor: doctor.doctorName,
          specialization: doctor.specialization,
          clinicId,
          doctorId,
          selectedDate: savedAppointment.selectedDate || selectedDate,
          selectedTime: savedAppointment.selectedTime || selectedTime,
        };

        setAppointment(appointmentData);

        localStorage.setItem(
          "appointment",
          JSON.stringify(appointmentData)
        );

        localStorage.removeItem("patientInfo");

        console.log("Appointment saved:", appointmentData);
      })
      .catch((err) => {
        console.error("Error saving appointment:", err);
        setError(err.message);
        appointmentSaved.current = false;
      });
  }, [
    clinic,
    doctor,
    selectedDate,
    selectedTime,
    clinicId,
    doctorId,
  ]);

  return (
    <>
      <Navbar />

      <main className="confirmation-page">
        <h1>Appointment Confirmation</h1>

        {error && <p role="alert">{error}</p>}

        <h2>{clinic?.clinicName || "Loading clinic..."}</h2>

        <p>
          👨‍⚕️ {doctor?.doctorName || "Loading doctor..."}
        </p>

        <p>
          🩺 {doctor?.specialization || "Not available"}
        </p>

        <p>📅 Appointment Date: {selectedDate}</p>

        <p>⏰ Appointment Time: {selectedTime}</p>

        {appointment && (
          <div className="patient-details">
            <h3>Patient Information</h3>
            <p>Patient Name: {appointment.patientName}</p>
            <p>Mobile Number: {appointment.phoneNumber}</p>
            <p>Village: {appointment.village}</p>
            <p>Age: {appointment.age}</p>
            <p>Symptoms: {appointment.symptoms}</p>
          </div>
        )}

        {appointment ? (
          <>
            <h3>Appointment booked successfully! ✅</h3>

            <p>
              Your Token: {appointment.token || "Token not available"}
            </p>

            <Link
              to="/live-queue"
              state={{
                selectedDate: appointment.selectedDate,
                selectedTime: appointment.selectedTime,
                clinicId,
                doctorId,
                appointmentId: appointment._id,
              }}
            >
              <button>View Live Queue</button>
            </Link>
          </>
        ) : (
          !error && <p>Saving appointment...</p>
        )}
      </main>
    </>
  );
}

export default AppointmentConfirmation;
