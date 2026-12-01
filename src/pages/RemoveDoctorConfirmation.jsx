import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

function RemoveDoctorConfirmation() {
  return (
    <>
      <Navbar />

      <main className="remove-doctor-confirmation-page">
        <h1>Remove Doctor</h1>

        <div className="remove-doctor-confirmation-card">
          <h2>Are you sure?</h2>

          <p>
            Do you really want to remove Dr. Rahul Patil from the clinic?
          </p>

          <div className="confirmation-actions">
            <Link to="/manage-clinic">
              <button>Cancel</button>
            </Link>

            <Link to="/manage-clinic">
              <button>Remove Doctor</button>
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}

export default RemoveDoctorConfirmation;