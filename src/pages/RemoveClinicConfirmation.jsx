import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

function RemoveClinicConfirmation() {
  return (
    <>
      <Navbar />

      <main className="remove-clinic-confirmation-page">
        <h1>Remove Clinic</h1>

        <div className="remove-clinic-confirmation-card">
          <h2>Are you sure?</h2>

          <p>
            Do you really want to remove City Care Hospital?
          </p>

          <div className="confirmation-actions">
            <Link to="/manage-clinic">
              <button>Cancel</button>
            </Link>

            <Link to="/manage-clinic">
              <button>Remove Clinic</button>
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}

export default RemoveClinicConfirmation;