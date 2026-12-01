import Navbar from "../components/Navbar";
import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";


function DatePicker() {
   

  const navigate = useNavigate();
  const location = useLocation();

  const clinicId = location.state?.clinicId;
  const doctorId = location.state?.doctorId;
  const patientInfo = location.state?.patientInfo || {};
  const [selectedDate, setSelectedDate] = useState("");
  return (
    <>
      <Navbar />

      <main className="date-picker-page">
        <h1>Select Date</h1>

        <h2>City Care Hospital</h2>
        <p>Dr. Rahul Patil - General Physician</p>

        <label htmlFor="appointment-date">
          Choose your appointment date:
        </label>

        <input id="appointment-date"
             type="date"
             value={selectedDate}
             onChange={(e) => setSelectedDate(e.target.value)}
       />

       <button onClick={() => {
        if (!selectedDate) {
        alert("Please select a date");
        return;
       }

        navigate("/time-picker", {
        state: {
            selectedDate,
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

export default DatePicker;