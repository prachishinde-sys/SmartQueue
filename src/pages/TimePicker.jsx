import Navbar from "../components/Navbar";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
function TimePicker() {
  
  const location = useLocation();
  const navigate = useNavigate();
  const selectedDate = location.state?.selectedDate;
  const clinicId = location.state?.clinicId;
  const doctorId = location.state?.doctorId;
  const patientInfo = location.state?.patientInfo || {};
  console.log("Patient Info:", patientInfo);
  console.log("Selected Date:", selectedDate);

  const [selectedTime, setSelectedTime] = useState("");

  return (
    <>
      <Navbar />

      <main className="time-picker-page">
        <h1>Select Time</h1>

        <h2>City Care Hospital</h2>
        <p>Dr. Rahul Patil - General Physician</p>

        <h3>Available Time Slots</h3>

        <div className="time-slots">
         <button onClick={() => setSelectedTime("10:00 AM")}>
          10:00 AM
         </button>
          <button onClick={() => setSelectedTime("10:30 AM")}>
            10:30 AM
          </button>

          <button onClick={() => setSelectedTime("11:00 AM")}>
           11:00 AM
          </button>

          <button onClick={() => setSelectedTime("11:30 AM")}>
            11:30 AM
          </button>

          <button onClick={() => setSelectedTime("12:00 PM")}>
            12:00 PM
          </button>

          <button onClick={() => setSelectedTime("12:30 PM")}>
           12:30 PM
          </button>
        </div>
        <p>Selected Time: {selectedTime}</p>

      <button onClick={() => {
      if (!selectedTime) {
      alert("Please select a time");
      return;
      }

        navigate("/appointment-confirmation", {
       state: {
                selectedDate,
                selectedTime,
                clinicId,
                doctorId,
                patientInfo,
              },
        });
        }}
        >
        Continue
       </button>
      </main>
    </>
  );
}

export default TimePicker;