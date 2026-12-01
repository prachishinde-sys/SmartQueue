import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("Patient");
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    fetch("https://smartqueue-backend-qh1l.onrender.com/api/doctors")
      .then((response) => response.json())
      .then((data) => {
        setDoctors(data);
      })
      .catch((error) => {
        console.error("Error fetching doctors:", error);
      });
  }, []);

  const handleSignup = async () => {
   if (!name || !email || !phoneNumber || !password || !confirmPassword || !role) {
      alert("Please fill all fields");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    if (role === "Doctor" && !doctorId) {
      alert("Please select a doctor");
      return;
    }

    try {
      const response = await fetch("https://smartqueue-backend-qh1l.onrender.com/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          phoneNumber,
          password,
          role,
          doctorId: role === "Doctor" ? doctorId : undefined,
        }),
      });

      const data = await response.json();

      console.log("Signup response:", data);

     if (!response.ok) {
       console.log("Backend error:", data);
       alert(JSON.stringify(data));
       return;
      }
      localStorage.setItem(
        "user",
        JSON.stringify({
          name,
          email,
          phoneNumber,
          password,
          role,
          doctorId: role === "Doctor" ? doctorId : null,
        })
      );

      alert("Account created successfully!");

      navigate("/login");
    } catch (error) {
      console.error("Signup error:", error);
      alert("Failed to create account");
    }
  };

  return (
    <>
      <Navbar />

      <main className="signup-page">
        <h1>Create Account</h1>

        <div className="signup-card">
          <label>Full Name</label>

          <input
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <label>Email</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Phone Number</label>

          <input
             type="tel"
             placeholder="Enter your phone number"
             value={phoneNumber}
             onChange={(e) => setPhoneNumber(e.target.value)}
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <label>Confirm Password</label>

          <input
            type="password"
            placeholder="Confirm your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <label>Account Type</label>

          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="Patient">Patient</option>
            <option value="Receptionist">Receptionist</option>
            <option value="Doctor">Doctor</option>
            <option value="Admin">Admin</option>
          </select>

          {role === "Doctor" && (
            <>
              <label>Select Doctor</label>

              <select
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
              >
                <option value="">Select Doctor</option>

                {doctors.map((doctor) => (
                  <option key={doctor._id} value={doctor._id}>
                    {doctor.doctorName}
                  </option>
                ))}
              </select>
            </>
          )}

          <button onClick={handleSignup}>Create Account</button>

          <p>
            Already have an account?{" "}
            <Link to="/login">Login</Link>
          </p>
        </div>
      </main>
    </>
  );
}

export default Signup;