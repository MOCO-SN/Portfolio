
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  isSessionValid,
  clearSessionAndLogout,
  setupActivityListeners
} from "../utils/authSession";

import "../styles/expired.css";

const PUBLIC_PATHS = ["/", "/login", "/error"];

export default function SessionMonitor() {
  const [showExpiry, setShowExpiry] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (PUBLIC_PATHS.includes(location.pathname)) {
      setShowExpiry(false);
      return;
    }

    let active = true;

    const checkSession = () => {
      if (!active) return;

      const userId = localStorage.getItem("loggedInUserId");

      if (!userId) {
        setShowExpiry(false);
        return;
      }

      if (!isSessionValid()) {
        setShowExpiry(true);
      }
    };

    const cleanup = setupActivityListeners();

    checkSession();

    const interval = setInterval(checkSession, 1000);

    const handleStorage = (event) => {
      if (
        event.key === "loggedInUserId" ||
        event.key === "sessionExpiry" ||
        event.key === "lastActivityTime"
      ) {
        checkSession();
      }
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      active = false;
      clearInterval(interval);
      cleanup();
      window.removeEventListener("storage", handleStorage);
    };
  }, [location.pathname]);

  const handleLogout = async () => {
    await clearSessionAndLogout();
    window.location.href = "/login";
  };

  if (!showExpiry) return null;

  return (
    <div className="session-overlay">
      <div className="session-modal">
        <div className="session-icon">⏱</div>

        <h2>Session Expired</h2>

        <p>
          Your session has expired due to inactivity.
          Please log in again to continue.
        </p>

        <button onClick={handleLogout}>
          Login Again
        </button>
      </div>
    </div>
  );
}
