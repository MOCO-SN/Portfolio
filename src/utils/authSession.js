
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

// ==================================================
// SESSION CONFIGURATION
// ==================================================

export const SESSION_DURATION = 15 * 60 * 1000;

export const LOVE_SECRET = "MocoSecretLove2025";

// Local storage keys
const USER_ID_KEY = "loggedInUserId";
const SESSION_EXPIRY_KEY = "sessionExpiry";
const LAST_ACTIVITY_KEY = "lastActivityTime";

// ==================================================
// SHA-256 HASH
// ==================================================

export async function sha256(message) {
  const encoder = new TextEncoder();
  const data = encoder.encode(message);

  const hashBuffer = await crypto.subtle.digest(
    "SHA-256",
    data
  );

  return Array.from(new Uint8Array(hashBuffer))
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

// ==================================================
// INITIALIZE SESSION
// ==================================================

export function initializeSession(userId) {
  if (!userId) {
    throw new Error("User ID is required.");
  }

  const now = Date.now();

  localStorage.setItem(USER_ID_KEY, userId);
  localStorage.setItem(
    SESSION_EXPIRY_KEY,
    String(now + SESSION_DURATION)
  );
  localStorage.setItem(
    LAST_ACTIVITY_KEY,
    String(now)
  );

  return true;
}

// ==================================================
// CHECK SESSION VALIDITY
// ==================================================

export function isSessionValid(expectedUid = null) {
  const userId = localStorage.getItem(USER_ID_KEY);
  const expiry = Number(
    localStorage.getItem(SESSION_EXPIRY_KEY)
  );
  const lastActivity = Number(
    localStorage.getItem(LAST_ACTIVITY_KEY)
  );

  if (!userId) return false;

  if (expectedUid && userId !== expectedUid) {
    return false;
  }

  if (
    !Number.isFinite(expiry) ||
    !Number.isFinite(lastActivity) ||
    expiry <= 0 ||
    lastActivity <= 0
  ) {
    return false;
  }

  const now = Date.now();

  // Reject future timestamps
  if (lastActivity > now) return false;

  // Absolute expiry
  if (now >= expiry) return false;

  // Inactivity expiry
  if (now - lastActivity >= SESSION_DURATION) {
    return false;
  }

  return true;
}

// ==================================================
// UPDATE USER ACTIVITY
// ==================================================

export function updateActivity() {
  if (!isSessionValid()) {
    return false;
  }

  const now = Date.now();

  localStorage.setItem(
    LAST_ACTIVITY_KEY,
    String(now)
  );

  return true;
}

// ==================================================
// SETUP ACTIVITY LISTENERS
// ==================================================

export function setupActivityListeners() {
  const events = [
    "mousedown",
    "keydown",
    "touchstart",
    "scroll",
    "click",
    "mousemove"
  ];

  let lastUpdate = 0;

  const handleActivity = () => {
    const now = Date.now();

    // Avoid excessive localStorage writes
    if (now - lastUpdate < 3000) return;

    lastUpdate = now;

    updateActivity();
  };

  events.forEach(event => {
    document.addEventListener(
      event,
      handleActivity,
      { passive: true }
    );
  });

  return () => {
    events.forEach(event => {
      document.removeEventListener(
        event,
        handleActivity
      );
    });
  };
}

// ==================================================
// CLEAR LOCAL SESSION
// ==================================================

export function clearLocalSession() {
  localStorage.removeItem(USER_ID_KEY);
  localStorage.removeItem(SESSION_EXPIRY_KEY);
  localStorage.removeItem(LAST_ACTIVITY_KEY);
}

// ==================================================
// LOGOUT
// ==================================================

export async function clearSessionAndLogout() {
  clearLocalSession();

  try {
    await signOut(auth);
    return true;
  } catch (error) {
    console.error("Firebase logout error:", error);
    return false;
  }
}
