
import { Link } from "react-router-dom";
import "./HeroSection.css";

function HeroSection() {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <span className="hero-badge">
          Your Health, Simplified
        </span>

        <h1>
          Skip the Queue.
          <br />
          <span>Focus on Your Health.</span>
        </h1>

        <h2>Book Your Clinic Visit Easily.</h2>

        <p>
          Find trusted clinics, book appointments online,
          and track your queue in real time — all in one place.
        </p>

        <div className="hero-buttons">
          <Link to="/clinics" className="hero-primary-btn">
            Find a Clinic
            <span aria-hidden="true"> →</span>
          </Link>

          <Link to="/clinics" className="hero-secondary-btn">
            Book Appointment
          </Link>
        </div>

        <div className="hero-trust">
          <span>✓ Easy Online Booking</span>
          <span>✓ Live Queue Updates</span>
        </div>
      </div>

      <div className="hero-image">
        <img
          src="/doctor-patient.png"
          alt="Doctor consulting a patient"
        />
      </div>
    </section>
  );
}

export default HeroSection;
