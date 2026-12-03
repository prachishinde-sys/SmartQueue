const handleLogin = async () => {
  try {
    const response = await fetch(
      "https://smartqueue-backend-qh1l.onrender.com/api/login",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      alert(data.message);
      return;
    }

    localStorage.setItem("user", JSON.stringify(data.user));
    localStorage.setItem("token", data.token);

    alert("Login successful!");

    
  } catch (error) {
    console.error("Login error:", error);
    alert("Login failed");
  }
};