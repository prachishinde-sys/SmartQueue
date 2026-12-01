
import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";
import "./ReceptionDashboard.css";

function ReceptionDashboard() {
  return (
    <>
      <Navbar />

      <main className="reception-dashboard">
        <h1>Reception Dashboard</h1>

        <div className="reception-actions">
          <Link
            to="/patient-information"
            state={{ fromReceptionist: true }}
          >
            <button type="button">New Appointment</button>
          </Link>

          <Link to="/walk-in-patient">
            <button type="button">Walk-in Patient</button>
          </Link>

          <Link to="/common-queue">
            <button type="button">Call Next Patient</button>
          </Link>
        </div>
      </main>
    </>
  );
}

export default ReceptionDashboard;
