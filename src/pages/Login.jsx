import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleLogin = async () => {
    console.log("Entered Email:", email);
    console.log("Entered Password:", password);

    try {
      const response = await fetch("https://smartqueue-backend-qh1l.onrender.com/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      console.log("Login response:", data);

      if (!response.ok) {
        alert(data.message);
        return;
      }

      console.log("Token before save:", data.token);

      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("token", data.token);

      alert("Login successful!");
       if (data.user.role === "Patient") {
       navigate("/patient-information");
      }
       else if (data.user.role === "Receptionist") {
        navigate("/reception-dashboard");
      } else if (data.user.role === "Doctor") {
        navigate("/doctor-dashboard");
      } else if (data.user.role === "Admin") {
        navigate("/manage-clinic");
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("Login failed");
    }
  };

  return (
    <>
      <Navbar />

      <main className="login-page">
        <h1>Login</h1>

        <div className="login-card">
          <label>Email</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button onClick={handleLogin}>Login</button>

          <p>
            Don't have an account?{" "}
            <Link to="/signup">Create Account</Link>
          </p>
        </div>
      </main>
    </>
  );
}

export default Login;