import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import "./Navbar.css";

// Loud SmartQueue Notification Tune
const playNotificationSound = (audioContext) => {
  if (!audioContext || audioContext.state !== "running") return;

  const notes = [
    { frequency: 523.25, start: 0, duration: 0.35 },
    { frequency: 659.25, start: 0.35, duration: 0.35 },
    { frequency: 783.99, start: 0.70, duration: 0.35 },
    { frequency: 1046.50, start: 1.05, duration: 0.65 },
  ];

  notes.forEach((note) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.type = "triangle";
    oscillator.frequency.value = note.frequency;

    const start = audioContext.currentTime + note.start;

    gain.gain.setValueAtTime(0.8, start);
    gain.gain.setValueAtTime(0.8, start + note.duration - 0.08);
    gain.gain.exponentialRampToValueAtTime(
      0.01,
      start + note.duration
    );

    oscillator.start(start);
    oscillator.stop(start + note.duration);
  });
};

function Navbar() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const previousNotificationCount = useRef(null);
  const audioContextRef = useRef(null);

  // Enable notification sound after user interaction
  const enableNotificationSound = async () => {
    try {
      if (!audioContextRef.current) {
        const AudioContextClass =
          window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) return;

        audioContextRef.current = new AudioContextClass();
      }

      if (audioContextRef.current.state === "suspended") {
        await audioContextRef.current.resume();
      }
    } catch (error) {
      console.error("Audio error:", error);
    }
  };

  const getDashboard = () => {
    if (user?.role === "Patient") return "/patient-dashboard";
    if (user?.role === "Receptionist") return "/reception-dashboard";
    if (user?.role === "Doctor") return "/doctor-dashboard";
    if (user?.role === "Admin") return "/manage-clinic";
    return "/";
  };

  // Fetch patient notifications
  useEffect(() => {
    if (!token || user?.role !== "Patient") return;

    const fetchNotifications = async () => {
      try {
        const response = await fetch(
          "https://smartqueue-backend-qh1l.onrender.com/api/notifications",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch notifications");
        }

        const data = await response.json();

        // Debug notification count
        console.log(
          "Previous:",
          previousNotificationCount.current,
          "New:",
          data.length
        );

        // Play sound only when a new notification arrives
        if (
          previousNotificationCount.current !== null &&
          data.length > previousNotificationCount.current
        ) {
          playNotificationSound(audioContextRef.current);
        }

        previousNotificationCount.current = data.length;
        setNotifications(data);

      } catch (error) {
        console.error("Notification error:", error);
      }
    };

    fetchNotifications();

    const interval = setInterval(fetchNotifications, 15000);

    return () => clearInterval(interval);
  }, [token, user?.role]);

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

    const handleMarkAsRead = async (notificationId) => {
  try {
    const response = await fetch(
      `https://smartqueue-backend-qh1l.onrender.com/api/notifications/${notificationId}/read`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to mark notification as read");
    }

    setNotifications((prev) =>
      prev.map((notification) =>
        notification._id === notificationId
          ? { ...notification, isRead: true }
          : notification
      )
    );
      } catch (error) {
        console.error("Mark notification error:", error);
  }
};

    const handleEnablePush = async () => {
  try {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      alert("Push notifications are not supported in this browser.");
      return;
    }

    const permission = await Notification.requestPermission();

    if (permission !== "granted") {
      alert("Please allow notifications.");
      return;
    }

    const keyResponse = await fetch(
      "https://smartqueue-backend-qh1l.onrender.com/api/notifications/public-key"
    );

    if (!keyResponse.ok) {
      throw new Error("Failed to get public key");
    }

    const { publicKey } = await keyResponse.json();

    const urlBase64ToUint8Array = (base64String) => {
      const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
      const base64 = (base64String + padding)
        .replace(/-/g, "+")
        .replace(/_/g, "/");

      const rawData = window.atob(base64);

      return Uint8Array.from(rawData, (char) => char.charCodeAt(0));
    };

    const registration = await navigator.serviceWorker.ready;

    let subscription = await registration.pushManager.getSubscription();

    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });
    }

    const response = await fetch(
      "https://smartqueue-backend-qh1l.onrender.com/api/notifications/subscribe",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(subscription),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to save subscription");
    }

    alert("Push notifications enabled successfully!");
  } catch (error) {
    console.error("Push notification error:", error);
    alert("Unable to enable push notifications.");
  }
};


  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="logo">
        <Link to="/" className="logo-link">
          <svg
            className="heartbeat-icon"
            viewBox="0 0 48 48"
            aria-hidden="true"
          >
            <path
              d="M24 42 7 26C-3 14 11 2 21 12L24 16 27 12C37 2 51 14 41 26Z"
              fill="#ef4444"
            />
            <path
              d="M7 24h10l4-8 6 17 5-9h9"
              fill="none"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <span className="logo-text">SmartQueue</span>
        </Link>
      </div>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/clinics">Clinics</Link>
        <Link to="/doctors">Doctors</Link>
        <Link to="/about">About</Link>

        {token && user ? (
          <>
            <Link to={getDashboard()}>Dashboard</Link>

            {user.role === "Patient" && (
              <div className="notification-container">

                <button
                       type="button"
                       onClick={handleEnablePush}
                >
                            Enable Push Notifications
                </button>
                <button
                  type="button"
                  className="notification-bell"
                  onClick={async () => {
                    await enableNotificationSound();

                    playNotificationSound(audioContextRef.current);

                    setShowNotifications(!showNotifications);
                  }}
                  aria-label="Notifications"
                >
                  🔔

                  {unreadCount > 0 && (
                    <span className="notification-count">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="notification-dropdown">
                    <h3>Notifications</h3>

                    {notifications.length === 0 ? (
                      <p>No notifications yet.</p>
                    ) : (
                      notifications.map((notification) => (
                       <div
                           key={notification._id}
                           className={`notification-item ${
                           !notification.isRead ? "unread" : ""
                            }`}
                             onClick={() => handleMarkAsRead(notification._id)}
                          >
                          <p>{notification.message}</p>

                          <small>
                            {new Date(
                              notification.createdAt
                            ).toLocaleString()}
                          </small>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}

            <button type="button" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;