
import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <span className="footer-logo-icon">✚</span>
            SmartQueue
          </Link>

          <p>
            Smarter clinic visits, simpler appointments,
            and less time waiting.
          </p>
        </div>

        <div className="footer-links">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/clinics">Find Clinics</Link>
          <Link to="/clinics">Book Appointment</Link>
        </div>

        <div className="footer-info">
          <h3>Our Promise</h3>
          <p>Patient convenience comes first.</p>
          <p>© 2026 SmartQueue. All rights reserved.</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>Designed for easier healthcare access.</p>
      </div>
    </footer>
  );
}

export default Footer;
