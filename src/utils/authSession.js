
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

// Session expires after 15 minutes
export const SESSION_DURATION = 15 * 60 * 1000;

export const LOVE_SECRET = "MocoSecretLove2025";

// Local storage keys
const USER_ID_KEY = "loggedInUserId";
const SESSION_EXPIRY_KEY = "sessionExpiry";
const LAST_ACTIVITY_KEY = "lastActivityTime";

// --------------------------------------------------
// SHA-256 HASH
// --------------------------------------------------

export async function sha256(message) {
  const encoder = new TextEncoder();
  const data = encoder.encode(message);

  const hashBuffer = await crypto.subtle.digest(
    "SHA-256",
    data
  );

  const hashArray = Array.from(new Uint8Array(hashBuffer));

  return hashArray
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

// --------------------------------------------------
// INITIALIZE SESSION
// --------------------------------------------------

export function initializeSession(userId) {
  if (!userId) {
    throw new Error("User ID is required to initialize session.");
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
}

// --------------------------------------------------
// CHECK SESSION VALIDITY
// --------------------------------------------------

export function isSessionValid(expectedUid = null) {
  const userId = localStorage.getItem(USER_ID_KEY);
  const sessionExpiry = localStorage.getItem(SESSION_EXPIRY_KEY);
  const lastActivity = localStorage.getItem(LAST_ACTIVITY_KEY);

  if (!userId || !sessionExpiry || !lastActivity) {
    return false;
  }

  if (expectedUid && userId !== expectedUid) {
    return false;
  }

  const now = Date.now();

  const expiryTime = Number(sessionExpiry);
  const lastActivityTime = Number(lastActivity);

  if (
    !Number.isFinite(expiryTime) ||
    !Number.isFinite(lastActivityTime)
  ) {
    return false;
  }

  // Absolute session expiry
  if (now >= expiryTime) {
    return false;
  }

  // Inactivity timeout
  if (now - lastActivityTime >= SESSION_DURATION) {
    return false;
  }

  // Reject timestamps from the future
  if (lastActivityTime > now) {
    return false;
  }

  return true;
}

// --------------------------------------------------
// UPDATE USER ACTIVITY
// --------------------------------------------------

export function updateActivity() {
  if (!isSessionValid()) {
    return;
  }

  localStorage.setItem(
    LAST_ACTIVITY_KEY,
    String(Date.now())
  );
}

// --------------------------------------------------
// SETUP ACTIVITY LISTENERS
// --------------------------------------------------

export function setupActivityListeners() {
  const events = [
    "mousedown",
    "keydown",
    "touchstart",
    "scroll",
    "click",
  ];

  const handleActivity = () => {
    updateActivity();
  };

  events.forEach((event) => {
    document.addEventListener(event, handleActivity, {
      passive: true,
    });
  });

  return () => {
    events.forEach((event) => {
      document.removeEventListener(event, handleActivity);
    });
  };
}

// --------------------------------------------------
// CLEAR SESSION
// --------------------------------------------------

export function clearLocalSession() {
  localStorage.removeItem(USER_ID_KEY);
  localStorage.removeItem(SESSION_EXPIRY_KEY);
  localStorage.removeItem(LAST_ACTIVITY_KEY);
}

// --------------------------------------------------
// LOGOUT
// --------------------------------------------------

export async function clearSessionAndLogout() {
  clearLocalSession();

  try {
    await signOut(auth);
  } catch (error) {
    console.warn("SignOut error:", error);
  }
}
