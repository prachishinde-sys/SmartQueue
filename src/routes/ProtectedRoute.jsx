import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, allowedRoles }) {
  const savedUser = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("token");

  if (!savedUser || !token) {
    return <Navigate to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(savedUser.role)) {
    return <Navigate to="/login" />;
  }

  return children;
}

export default ProtectedRoute;