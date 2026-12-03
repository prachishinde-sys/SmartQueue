
import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import { useLocation, useNavigate } from "react-router-dom";
import "./CommonQueue.css";

function CommonQueue() {
  const location = useLocation();
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const patientName = location.state?.patientName;
  const phoneNumber = location.state?.phoneNumber;
  const token = localStorage.getItem("token");

  const [clinics, setClinics] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [selectedClinicId, setSelectedClinicId] = useState("");
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
   useEffect(() => {
  const doctorId = location.state?.doctorId;

  if (doctorId) {
    setSelectedDoctorId(doctorId);
  }
  }, 
  [location.state?.doctorId]);

  const [savedAppointment, setSavedAppointment] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [appointmentsLoading, setAppointmentsLoading] = useState(false);
  const [error, setError] = useState("");

  const now = new Date();

  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  // Load clinics and doctors
  useEffect(() => {
    let cancelled = false;

    const fetchClinicsAndDoctors = async () => {
      if (!token) {
        setError("Please login again.");
        setLoading(false);
        return;
      }

      try {
        const [clinicResponse, doctorResponse] = await Promise.all([
          fetch("https://smartqueue-backend-qh1l.onrender.com/api/clinics", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("https://smartqueue-backend-qh1l.onrender.com/api/doctors", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const clinicData = await clinicResponse.json();
        const doctorData = await doctorResponse.json();

        if (!clinicResponse.ok || !Array.isArray(clinicData)) {
          throw new Error(clinicData.message || "Unable to load clinics.");
        }

        if (!doctorResponse.ok || !Array.isArray(doctorData)) {
          throw new Error(doctorData.message || "Unable to load doctors.");
        }

        if (cancelled) return;

        setClinics(clinicData);
        setDoctors(doctorData);

        const requestedDoctorId = location.state?.doctorId;

        if (requestedDoctorId) {
        const requestedDoctor = doctorData.find(
       (doctor) => String(doctor._id) === String(requestedDoctorId)
      );

         if (requestedDoctor) {
         const clinicId =
         typeof requestedDoctor.clinicId === "object"
        ? requestedDoctor.clinicId?._id
        : requestedDoctor.clinicId;

           setSelectedDoctorId(requestedDoctor._id);
           setSelectedClinicId(String(clinicId || ""));
         }
       }

        if (user.role === "Doctor" && user.doctorId) {
          const assignedDoctor = doctorData.find(
            (item) => String(item._id) === String(user.doctorId)
          );

          if (assignedDoctor) {
            const assignedClinicId =
              typeof assignedDoctor.clinicId === "object"
                ? assignedDoctor.clinicId?._id
                : assignedDoctor.clinicId;

            setSelectedDoctorId(assignedDoctor._id);
            setSelectedClinicId(String(assignedClinicId || ""));
          }
        }
      } catch (err) {
        console.error("Clinic/doctor loading error:", err);

        if (!cancelled) {
          setError(err.message || "Unable to load clinics and doctors.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchClinicsAndDoctors();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Load appointments
  const fetchAppointments = async () => {
    if (!token) {
      setError("Please login again.");
      return;
    }

    setAppointmentsLoading(true);

    try {
      const response = await fetch(
        "https://smartqueue-backend-qh1l.onrender.com/api/appointments",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = await response.json();

      if (!response.ok || !Array.isArray(data)) {
        throw new Error(data.message || "Unable to load appointments.");
      }

      setAppointments(data);
    } catch (err) {
      console.error("Appointments loading error:", err);
      setError(err.message || "Unable to load appointments.");
    } finally {
      setAppointmentsLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedDoctor = doctors.find(
    (item) => String(item._id) === String(selectedDoctorId)
  );

  const selectedClinic = clinics.find(
    (item) => String(item._id) === String(selectedClinicId)
  );

  const clinicDoctors = doctors.filter((item) => {
    const itemClinicId =
      typeof item.clinicId === "object"
        ? item.clinicId?._id
        : item.clinicId;

    return String(itemClinicId) === String(selectedClinicId);
  });

  // Today's active appointments
  const doctorAppointments = useMemo(() => {
    if (!selectedDoctorId) return [];

    return appointments.filter((appointment) => {
      const appointmentDoctorId =
        typeof appointment.doctorId === "object"
          ? appointment.doctorId?._id
          : appointment.doctorId;

      return (
        String(appointmentDoctorId) === String(selectedDoctorId) &&
        appointment.selectedDate === today &&
        !["Cancelled", "Completed"].includes(appointment.status)
      );
    });
  }, [appointments, selectedDoctorId, today]);

  // Waiting queue
  const waitingPatients = useMemo(() => {
    return [
      ...new Map(
        doctorAppointments
          .filter((appointment) => appointment.status === "Waiting")
          .map((appointment) => [appointment._id, appointment])
      ).values(),
    ].sort((a, b) => {
      const tokenA = parseInt(String(a.token || "").replace(/\D/g, ""), 10);
      const tokenB = parseInt(String(b.token || "").replace(/\D/g, ""), 10);

      return (
        (Number.isNaN(tokenA) ? Infinity : tokenA) -
        (Number.isNaN(tokenB) ? Infinity : tokenB)
      );
    });
  }, [doctorAppointments]);

  const currentPatient = doctorAppointments.find(
    (appointment) => appointment.status === "In Consultation"
  );

  // Save walk-in patient
  const handleCreateWalkIn = async () => {
    if (!token) {
      alert("Please login again.");
      return;
    }

    if (!selectedClinic?._id || !selectedDoctor?._id) {
      alert("Please select a clinic and doctor first.");
      return;
    }

    const village = location.state?.village;
    const age = location.state?.age;
    const symptoms = location.state?.symptoms;

    if (
      !patientName?.trim() ||
      !phoneNumber?.trim() ||
      !village?.trim() ||
      !age ||
      !symptoms?.trim()
    ) {
      alert("Patient information is incomplete. Please register again.");
      return;
    }

    if (!/^[0-9]{10}$/.test(phoneNumber)) {
      alert("Please enter a valid 10-digit phone number.");
      return;
    }

    const payload = {
      clinicId: selectedClinic._id,
      doctorId: selectedDoctor._id,
      patientName: patientName.trim(),
      phoneNumber: phoneNumber.trim(),
      village: village.trim(),
      age: Number(age),
      symptoms: symptoms.trim(),
      selectedDate: today,
      selectedTime: "Walk-in",
    };

    try {
      const response = await fetch(
        "https://smartqueue-backend-qh1l.onrender.com/api/appointments",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to save walk-in patient.");
        return;
      }

      setSavedAppointment(data.appointment || data);
      alert("Walk-in patient saved successfully!");
      await fetchAppointments();
    } catch (error) {
      console.error("Walk-in save error:", error);
      alert("Failed to save walk-in patient.");
    }
  };

  // Call next patient
  const handleCallNextPatient = async () => {
    if (!token) {
      alert("Please login again. Authentication token is missing.");
      return;
    }

    if (!selectedDoctorId || !selectedClinicId) {
      alert("Please select a clinic and doctor first.");
      return;
    }

    if (loading || appointmentsLoading) {
      alert("Please wait while queue information is loading.");
      return;
    }

    if (waitingPatients.length === 0) {
      alert("No waiting patients.");
      return;
    }

    const nextPatient = waitingPatients[0];

    if (!nextPatient?._id || nextPatient.status !== "Waiting") {
      alert("The next appointment is not available.");
      return;
    }

    try {
      const response = await fetch(
        `https://smartqueue-backend-qh1l.onrender.com/api/appointments/${nextPatient._id}/call-next`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ doctorId: selectedDoctorId }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || data.error || "Unable to call next patient.");
        return;
      }

      await fetchAppointments();

      navigate("/current-patient", {
        state: {
          appointmentId: data.appointment?._id || nextPatient._id,
          doctorId: selectedDoctorId,
        },
      });
    } catch (err) {
      console.error("Call next error:", err);
      alert("Unable to connect to the server. Check whether backend is running.");
    }
  };

  return (
    <>
      <Navbar />

      <main className="common-queue-page">
        <div className="common-queue-container">
          <h1>Common Queue</h1>

          {error && (
            <p role="alert" className="error-message">
              {error}
            </p>
          )}

          {loading ? (
            <p>Loading clinics and doctors...</p>
          ) : (
            <>
              <section className="queue-info">
                <h2>Select Clinic and Doctor</h2>

                <label htmlFor="clinic-select">Clinic</label>
                <select
                  id="clinic-select"
                  value={selectedClinicId}
                  onChange={(event) => {
                    setSelectedClinicId(event.target.value);
                    setSelectedDoctorId("");
                  }}
                >
                  <option value="">Select Clinic</option>
                  {clinics.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.clinicName || item.name}
                    </option>
                  ))}
                </select>

                <label htmlFor="doctor-select">Doctor</label>
                <select
                  id="doctor-select"
                  value={selectedDoctorId}
                  onChange={(event) => setSelectedDoctorId(event.target.value)}
                  disabled={!selectedClinicId}
                >
                  <option value="">Select Doctor</option>
                  {clinicDoctors.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.doctorName || item.name}
                    </option>
                  ))}
                </select>
              </section>

              {!selectedDoctorId ? (
                <p>Please select a clinic and doctor to view the queue.</p>
              ) : (
                <>
                  <section className="queue-info">
                    <h2>
                      {selectedClinic?.clinicName ||
                        selectedClinic?.name ||
                        "Clinic"}
                    </h2>

                    <p>
                      <strong>Doctor:</strong>{" "}
                      {selectedDoctor?.doctorName ||
                        selectedDoctor?.name ||
                        "Not available"}
                    </p>

                    <p>
                      <strong>Specialization:</strong>{" "}
                      {selectedDoctor?.specialization || "Not available"}
                    </p>

                    <p>
                      <strong>Date:</strong> {today}
                    </p>
                  </section>

                  <section className="current-token">
                    <h2>Current Patient</h2>

                    {currentPatient ? (
                      <>
                        <p>
                          <strong>Token:</strong>{" "}
                          {currentPatient.token || "N/A"}
                        </p>
                        <p>
                          <strong>Patient:</strong>{" "}
                          {currentPatient.patientName ||
                            currentPatient.userId?.name ||
                            "Patient"}
                        </p>
                        <p>
                          <strong>Status:</strong> {currentPatient.status}
                        </p>
                      </>
                    ) : (
                      <p>No patient is currently in consultation.</p>
                    )}
                  </section>

                  <section className="next-patient">
                    <h2>Next Patient</h2>

                    {waitingPatients.length > 0 ? (
                      <>
                        <p>
                          <strong>Token:</strong>{" "}
                          {waitingPatients[0].token || "N/A"}
                        </p>
                        <p>
                          <strong>Patient:</strong>{" "}
                          {waitingPatients[0].patientName ||
                            waitingPatients[0].userId?.name ||
                            "Patient"}
                        </p>
                      </>
                    ) : (
                      <p>No waiting patients.</p>
                    )}

                    <p>
                      <strong>Waiting count:</strong> {waitingPatients.length}
                    </p>

                    <button
                      type="button"
                      onClick={handleCallNextPatient}
                      disabled={
                        appointmentsLoading || waitingPatients.length === 0
                      }
                    >
                      Call Next Patient
                    </button>
                  </section>

                  <section className="waiting-list">
                    <h2>Waiting Queue</h2>

                    {waitingPatients.length === 0 ? (
                      <p>No patients are waiting.</p>
                    ) : (
                      <table>
                        <thead>
                          <tr>
                            <th>Token</th>
                            <th>Patient Name</th>
                            <th>Time</th>
                            <th>Status</th>
                          </tr>
                        </thead>

                        <tbody>
                          {waitingPatients.map((appointment) => (
                            <tr key={appointment._id}>
                              <td>{appointment.token || "N/A"}</td>
                              <td>
                                {appointment.patientName ||
                                  appointment.userId?.name ||
                                  "Patient"}
                              </td>
                              <td>{appointment.selectedTime || "N/A"}</td>
                              <td>{appointment.status}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </section>
                </>
              )}

              {patientName && phoneNumber && (
                <section className="walk-in-section">
                  <h2>Walk-in Patient</h2>

                  <p>
                    <strong>Name:</strong> {patientName}
                  </p>

                  <p>
                    <strong>Phone:</strong> {phoneNumber}
                  </p>

                  <button
                    type="button"
                    onClick={handleCreateWalkIn}
                    disabled={Boolean(savedAppointment) || !selectedDoctorId}
                  >
                    {savedAppointment
                      ? "Walk-in Patient Saved"
                      : "Save Walk-in Patient"}
                  </button>

                  {savedAppointment && (
                    <p>
                      <strong>Token:</strong>{" "}
                      {savedAppointment.token || "Created"}
                    </p>
                  )}
                </section>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}

export default CommonQueue;
